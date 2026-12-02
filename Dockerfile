# مرحله اول: بیلد کردن فرانت‌اند (ری‌اکت)
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# مرحله دوم: محیط اصلی لاراول
FROM serversideup/php:8.3-fpm-nginx

# کپی کردن فایل‌های پروژه
COPY . /var/www/html

# کپی کردن فایل‌های بیلد شده ری‌اکت به پوشه پابلیک لاراول
COPY --from=frontend-builder /app/dist /var/www/html/public

# تنظیم دسترسی‌ها برای لاراول
USER root
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache
USER www-data