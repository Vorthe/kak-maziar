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
        then: function () {
            // Sanctum only treats a request as stateful when its Origin matches
            // SANCTUM_STATEFUL_DOMAINS. In Docker the SPA is served from the same
            // origin as the API (localhost:8000), which is not in that list, so
            // cookie auth fails with 401. Add the app and frontend origins.
            // This runs after config is loaded (unlike withMiddleware).
            $originFrom = function (string $url): ?string {
                $host = parse_url($url, PHP_URL_HOST);

                if (! $host) {
                    return null;
                }

                $port = parse_url($url, PHP_URL_PORT);

                return $port ? "{$host}:{$port}" : $host;
            };

            $stateful = array_filter((array) config('sanctum.stateful', []));

            $extraOrigins = array_values(array_unique(array_filter([
                $originFrom((string) config('app.url')),
                $originFrom((string) env('FRONTEND_URL')),
            ])));

            config([
                'sanctum.stateful' => array_values(array_unique([
                    ...$stateful,
                    ...$extraOrigins,
                ])),
            ]);

            require __DIR__.'/../routes/stripe.php';
        },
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
