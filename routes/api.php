<?php

use App\Http\Controllers\ArticleController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClassRequestController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\PodcastController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TestController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register'])->middleware(['web']);
Route::post('/login', [AuthController::class, 'login'])->middleware(['web']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'updatePassword']);
    Route::post('/profile/avatar', [ProfileController::class, 'uploadAvatar']);
    Route::get('/test/questions', [TestController::class, 'questions']);
    Route::post('/test/submit', [TestController::class, 'submit']);
    Route::get('/test/attempt', [TestController::class, 'getAttempt']);

    Route::prefix('classes')->group(function () {
        Route::post('/request', [ClassRequestController::class, 'request']);
        Route::get('/my-requests', [ClassRequestController::class, 'myRequests']);
        Route::post('/{classRequest}/confirm', [ClassRequestController::class, 'confirm']);
    });
});

Route::apiResource('articles', ArticleController::class)->only(['index', 'show']);

Route::get('/pages/{slug}', [PageController::class, 'show']);

Route::get('/podcasts', [PodcastController::class, 'index']);
Route::get('/products', [ProductController::class, 'index']);