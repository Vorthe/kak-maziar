<?php

use Illuminate\Support\Facades\Route;

// مسیر اصلی (خانه) - فایل index.html ری‌اکت را نشان می‌دهد
Route::get('/', function () {
    return response()->file(public_path('index.html'));
});

// این Fallback برای تمام مسیرهای دیگر (مثل /articles, /dashboard, /login و...) است
// تا ری‌اکت بتواند مسیریابی خودش را انجام دهد.
Route::fallback(function () {
    $path = public_path('index.html');
    if (file_exists($path)) {
        return response()->file($path);
    }

    return abort(404);
});
