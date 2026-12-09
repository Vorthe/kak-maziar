<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    /**
     * Return all products.
     */
    public function index(): JsonResponse
    {
        return response()->json(Product::all());
    }
}