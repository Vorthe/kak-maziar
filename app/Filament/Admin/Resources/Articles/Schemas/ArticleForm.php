<?php

namespace App\Filament\Admin\Resources\Articles\Schemas;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class ArticleForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('category_id')
                    ->label('Category')
                    ->relationship('category', 'name')
                    ->required(),
                TextInput::make('title')
                    ->label('Title')
                    ->required()
                    ->maxLength(255),
                TextInput::make('slug')
                    ->label('Slug')
                    ->required()
                    ->maxLength(255)
                    ->unique(ignoreRecord: true),
                Select::make('level')
                    ->label('Level')
                    ->options([
                        'A1' => 'A1', 'A2' => 'A2', 'B1' => 'B1', 'B2' => 'B2', 'C1' => 'C1', 'C2' => 'C2',
                    ])
                    ->searchable()
                    ->nullable(),
                \Filament\Forms\Components\Textarea::make('content')
                    ->label('Content')
                    ->required()
                    ->rows(10)
                    ->columnSpanFull(),
                Toggle::make('is_published')
                    ->label('Is Published')
                    ->default(false),
            ]);
    }
}
