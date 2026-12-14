<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: fn () => require __DIR__.'/../routes/stripe.php',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // اعتماد به پروکسی‌ها برای تشخیص درست HTTPS
        $middleware->trustProxies(at: '*');
        // تنظیمات قبلی شما (statefulApi و ...)
        $middleware->statefulApi();
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
