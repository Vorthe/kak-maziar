<?php

namespace Database\Seeders;

use App\Models\Page;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. ساخت ادمین (برای پنل Filament)
        User::updateOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('admin1234'),
                'role' => 'teacher',
            ]
        );

        // 2. About page content
        Page::updateOrCreate(
            ['slug' => 'about'],
            ['content' => '<h2>My Story</h2><p>Write your story here...</p>']
        );

        // 3. اجرای سیدر سوالات
        $this->call([
            TestSeeder::class,
        ]);
    }
}
