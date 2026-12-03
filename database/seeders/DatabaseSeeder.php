<?php

namespace Database\Seeders;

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

        // 2. اجرای سیدر سوالات
        $this->call([
            TestSeeder::class,
        ]);
    }
}
