# ---------- مرحله ۱: بیلد فرانت‌اند ری‌اکت ----------
FROM node:20-alpine AS frontend-builder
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
FROM php:8.3-fpm

# نصب Nginx، Supervisor، Gosu و پیش‌نیازها
RUN apt-get update && apt-get install -y \
    nginx \
    supervisor \
    gosu \
    libpq-dev \
    libzip-dev \
    libicu-dev \
    libpng-dev \
    unzip \
    && docker-php-ext-install pdo_pgsql pdo_mysql zip intl bcmath gd \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# نصب Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# تنظیم پوشه کاری
WORKDIR /var/www/html

# کپی کردن فایل‌های پروژه
COPY --chown=www-data:www-data . /var/www/html
COPY --from=vendor --chown=www-data:www-data /app/vendor /var/www/html/vendor
COPY --from=frontend-builder --chown=www-data:www-data /app/frontend/dist /var/www/html/public
COPY --from=laravel-builder --chown=www-data:www-data /app/public/build /var/www/html/public/build

# ⭐️ نکته کلیدی: ساخت Assetهای Filament و Livewire در زمان Build (نه Runtime)
RUN php artisan filament:assets && \
    php artisan livewire:publish --assets && \
    chown -R www-data:www-data /var/www/html/public

# تنظیم دسترسی‌ها
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# تنظیمات Nginx
RUN echo "server { \
    listen 8080; \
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
}" > /etc/nginx/conf.d/default.conf

# تنظیمات Supervisor
RUN echo "[supervisord]\nnodaemon=true\n\n[program:php-fpm]\ncommand=php-fpm\n\n[program:nginx]\ncommand=nginx -g 'daemon off;'" > /etc/supervisor/conf.d/supervisord.conf

# اسکریپت شروع (فقط برای مایگریشن و سید)
RUN echo '#!/bin/sh\n\
php artisan config:clear\n\
php artisan route:clear\n\
php artisan view:clear\n\
php artisan storage:link\n\
php artisan migrate --force\n\
php artisan db:seed --force\n\
gosu www-data php artisan migrate --force\n\
exec supervisord -c /etc/supervisor/conf.d/supervisord.conf' > /usr/local/bin/start.sh && chmod +x /usr/local/bin/start.sh

EXPOSE 8080

CMD ["/usr/local/bin/start.sh"]