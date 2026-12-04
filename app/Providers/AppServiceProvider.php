<?php

namespace App\Providers;

use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // اجبار به استفاده از HTTPS در محیط پروداکشن
        if (config('app.env') === 'production') {
            URL::forceScheme('https');
        }
    }
}
