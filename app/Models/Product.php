<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'name',
        'description',
        'price',
        'file_path',
        'cover_image',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
        ];
    }
}