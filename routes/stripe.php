<?php

use App\Http\Controllers\StripeController;
use Illuminate\Support\Facades\Route;

Route::middleware(['api', 'auth:sanctum'])->group(function () {
    Route::post('/stripe/create-payment-intent', [StripeController::class, 'createPaymentIntent']);
});

Route::post('/stripe/webhook', [StripeController::class, 'handleWebhook']);