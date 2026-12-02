# ---------- مرحله ۱: بیلد کردن فرانت‌اند ----------
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ---------- مرحله ۲: ایمیج نهایی برای پروداکشن ----------
FROM serversideup/php:8.3-fpm-nginx

# 1. تغییر موقت کاربر به root برای انجام عملیات کپی فایل‌ها
USER root

# 2. کپی کردن کل پروژه لاراول به مسیر پیش‌فرض ایمیج
COPY --chown=www-data:www-data . /var/www/html

# 3. کپی کردن فایل‌های بیلد شده ری‌اکت به پوشه public لاراول
COPY --from=frontend-builder --chown=www-data:www-data /app/dist /var/www/html/public

# 4. اطمینان از دسترسی صحیح به پوشه‌های استوریج و کش
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# 5. برگشت به کاربر پیش‌فرض (www-data)
USER www-data