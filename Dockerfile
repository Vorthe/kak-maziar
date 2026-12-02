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
RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

# ---------- مرحله ۳: ایمیج نهایی ----------
FROM serversideup/php:8.3-fpm-nginx

USER root

# کپی کردن کدهای اصلی لاراول
COPY --chown=www-data:www-data . /var/www/html

# کپی کردن پوشه vendor ساخته شده
COPY --from=vendor --chown=www-data:www-data /app/vendor /var/www/html/vendor

# کپی کردن فایل‌های بیلد شده فرانت‌اند
COPY --from=frontend-builder --chown=www-data:www-data /app/dist /var/www/html/public

# اطمینان از دسترسی‌های صحیح
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# غیرفعال کردن اسکریپت‌های خودکار ایمیج (برای جلوگیری از کرش)
ENV AUTORUN_ENABLED=false

# ساخت یک اسکریپت شخصی برای اجرای مایگریشن و بالا آوردن سرور
RUN echo '#!/bin/sh\n\
php artisan migrate --force\n\
exec /init' > /usr/local/bin/start.sh && chmod +x /usr/local/bin/start.sh

USER www-data
ENTRYPOINT ["/usr/local/bin/start.sh"]