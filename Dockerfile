# ---------- مرحله ۱: بیلد فرانت‌اند ری‌اکت ----------
FROM node:20-alpine AS frontend-builder
ARG VITE_STRIPE_PUBLIC_KEY
ENV VITE_STRIPE_PUBLIC_KEY=${VITE_STRIPE_PUBLIC_KEY}
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ---------- مرحله ۲: بیلد فایل‌های Vite لاراول ----------
FROM node:20-alpine AS laravel-builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY vite.config.js ./
COPY resources/ ./resources/
RUN npm run build

# ---------- مرحله ۳: نصب وابستگی‌های PHP ----------
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-scripts --ignore-platform-reqs

# ---------- مرحله ۴: ایمیج نهایی ----------
FROM php:8.3-fpm-bookworm

# تغییر منبع به آینه ایرانی برای دور زدن تحریم
RUN sed -i 's/deb.debian.org/mirror.arvancloud.ir/g' /etc/apt/sources.list.d/debian.sources || true
RUN sed -i 's/security.debian.org/mirror.arvancloud.ir/g' /etc/apt/sources.list.d/debian.sources || true

# نصب پیش‌نیازها + کامپایل Redis از سورس گیت‌هاب (دور زدن PECL)
# نصب پیش‌نیازها + کامپایل Redis از سورس گیت‌هاب (دور زدن PECL)
RUN apt-get update && apt-get install -y --no-install-recommends \
    nginx \
    supervisor \
    gosu \
    libpq-dev \
    libzip-dev \
    libicu-dev \
    libpng-dev \
    libssl-dev \
    unzip \
    curl \
    $PHPIZE_DEPS \
    && docker-php-ext-install pdo_pgsql pdo_mysql zip intl bcmath gd \
    && mkdir -p /usr/src/php/ext/redis \
    && curl -L -o /tmp/redis.tar.gz https://github.com/phpredis/phpredis/archive/refs/tags/6.0.2.tar.gz \
    && tar xfz /tmp/redis.tar.gz -C /usr/src/php/ext/redis --strip-components=1 \
    && rm -rf /tmp/redis.tar.gz \
    && docker-php-ext-install redis \
    && apt-get purge -y --auto-remove $PHPIZE_DEPS \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# نصب Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# تنظیم پوشه کاری
WORKDIR /var/www/html

# کپی کردن فایل‌های پروژه
COPY --chown=www-data:www-data . /var/www/html
COPY --from=vendor --chown=www-data:www-data /app/vendor /var/www/html/vendor
COPY --from=frontend-builder --chown=www-data:www-data /app/frontend/dist /var/www/html/public
COPY --from=laravel-builder --chown=www-data:www-data /app/public/build /var/www/html/public/build

# ساخت Assetهای Filament و Livewire
RUN rm -f bootstrap/cache/*.php && \
    php artisan filament:assets && \
    php artisan livewire:publish --assets && \
    chown -R www-data:www-data /var/www/html/public

# تنظیم دسترسی‌ها
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# نصب envsubst برای خواندن متغیر $PORT
RUN apt-get update && apt-get install -y gettext-base && apt-get clean && rm -rf /var/lib/apt/lists/*

# ساخت تمپلیت Nginx با متغیر داینامیک
RUN echo "server { \
    listen \${PORT}; \
    root /var/www/html/public; \
    index index.php index.html; \
    location / { \
        try_files \$uri \$uri/ /index.php?\$query_string; \
    } \
    location ~ \.php$ { \
        include fastcgi_params; \
        fastcgi_pass 127.0.0.1:9000; \
        fastcgi_param SCRIPT_FILENAME \$document_root\$fastcgi_script_name; \
    } \
}" > /etc/nginx/conf.d/default.conf.template

# تنظیمات Supervisor (شامل PHP-FPM، Nginx و Queue Worker)
RUN echo "[supervisord]\nnodaemon=true\n\n[program:php-fpm]\ncommand=php-fpm\n\n[program:nginx]\ncommand=nginx -g 'daemon off;'\n\n[program:queue-worker]\ncommand=php artisan queue:work redis --sleep=3 --tries=3\nautostart=true\nautorestart=true\nuser=www-data\nstopwaitsecs=3600\nstdout_logfile=/dev/stdout\nstdout_logfile_maxbytes=0\nstderr_logfile=/dev/stderr\nstderr_logfile_maxbytes=0" > /etc/supervisor/conf.d/supervisord.conf

# اسکریپت شروع
RUN echo '#!/bin/sh\n\
php artisan config:clear\n\
php artisan route:clear\n\
php artisan view:clear\n\
php artisan storage:link\n\
php artisan migrate --force\n\
php artisan db:seed --force\n\
gosu www-data php artisan migrate --force\n\
envsubst '\''$PORT'\'' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf\n\
exec supervisord -c /etc/supervisor/conf.d/supervisord.conf' > /usr/local/bin/start.sh && chmod +x /usr/local/bin/start.sh

EXPOSE 8080

CMD ["/usr/local/bin/start.sh"]