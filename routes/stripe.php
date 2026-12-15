<?php

use App\Http\Controllers\StripeController;
use Illuminate\Support\Facades\Route;

// Authenticated SPA checkout. The "api" group is required: it injects
// Sanctum's EnsureFrontendRequestsAreStateful middleware, which is what
// starts the session and CSRF handling for cookie-based auth.
Route::middleware(['api', 'auth:sanctum'])->group(function () {
    Route::post('/stripe/create-payment-intent', [StripeController::class, 'createPaymentIntent']);
});

// Webhooks must stay unauthenticated; Stripe signs the payload instead.
Route::post('/stripe/webhook', [StripeController::class, 'handleWebhook']);
