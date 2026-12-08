<?php

namespace App\Filament\Admin\Resources\Users\Schemas;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class UserForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')
                    ->label('Name')
                    ->required()
                    ->maxLength(255),
                TextInput::make('email')
                    ->label('Email')
                    ->required()
                    ->email()
                    ->maxLength(255),
                Select::make('role')
                    ->label('Role')
                    ->required()
                    ->options([
                        'student' => 'Student',
                        'teacher' => 'Teacher',
                    ]),
                TextInput::make('created_at')
                    ->label('Created At')
                    ->disabled(),
            ]);
    }
}