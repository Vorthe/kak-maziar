# ---------- مرحله ۱: بیلد فرانت‌اند ----------
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ---------- مرحله ۲: نصب وابستگی‌های PHP (Vendor) ----------
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
# نادیده گرفتن نیازمندی‌های پلتفرم (چون در مرحله بعد نصب می‌شوند)
RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts \
    --ignore-platform-reqs

# ---------- مرحله ۳: ایمیج نهایی (خام و استاندارد) ----------
FROM php:8.3-fpm

# نصب Nginx، Supervisor و پیش‌نیازهای سیستمی
RUN apt-get update && apt-get install -y \
    nginx \
    supervisor \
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

# کپی کردن فایل‌های پروژه و پوشه vendor
COPY --chown=www-data:www-data . /var/www/html
COPY --from=vendor --chown=www-data:www-data /app/vendor /var/www/html/vendor

# کپی کردن فایل‌های بیلد شده فرانت‌اند
COPY --from=frontend-builder --chown=www-data:www-data /app/dist /var/www/html/public

# تنظیم دسترسی‌ها
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# تنظیمات Nginx (گوش دادن روی پورت 8080)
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
}" > /etc/nginx/sites-available/default

# تنظیمات Supervisor (اجرای همزمان Nginx و PHP-FPM)
RUN echo "[supervisord]\nnodaemon=true\n\n[program:php-fpm]\ncommand=php-fpm\n\n[program:nginx]\ncommand=nginx -g 'daemon off;'" > /etc/supervisor/conf.d/supervisord.conf

# اسکریپت شروع: اجرای مایگریشن و بعد روشن کردن سرویس‌ها
RUN echo '#!/bin/sh\nphp artisan migrate --force\nexec supervisord -c /etc/supervisor/conf.d/supervisord.conf' > /usr/local/bin/start.sh && chmod +x /usr/local/bin/start.sh

EXPOSE 8080

CMD ["/usr/local/bin/start.sh"]