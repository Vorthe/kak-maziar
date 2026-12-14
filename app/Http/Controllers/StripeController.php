<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Webhook;

class StripeController extends Controller
{
    public function createPaymentIntent(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'amount' => ['required', 'integer', 'min:50'],
        ]);

        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        \Stripe\Stripe::setApiKey(env('STRIPE_SECRET'));

        try {
            $intent = \Stripe\PaymentIntent::create([
                'amount' => $validated['amount'],
                'currency' => 'usd',
                'metadata' => [
                    'product_id' => $validated['product_id'],
                ],
            ]);
        } catch (\Stripe\Exception\ApiErrorException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        $order = Order::create([
            'user_id' => $user->id,
            'total' => $validated['amount'],
            'status' => 'pending',
            'stripe_payment_intent_id' => $intent->id,
        ]);

        return response()->json([
            'clientSecret' => $intent->client_secret,
            'order_id' => $order->id,
        ]);
    }

    public function handleWebhook(Request $request): JsonResponse
    {
        $payload = $request->getContent();
        $signature = $request->header('Stripe-Signature');
        $endpointSecret = env('STRIPE_WEBHOOK_SECRET');

        try {
            $event = Webhook::constructEvent($payload, $signature, $endpointSecret);
        } catch (SignatureVerificationException $e) {
            return response()->json(['message' => 'Invalid signature.'], 400);
        } catch (\UnexpectedValueException $e) {
            return response()->json(['message' => 'Invalid payload.'], 400);
        }

        if ($event->type === 'payment_intent.succeeded') {
            $intent = $event->data->object;

            Order::where('stripe_payment_intent_id', $intent->id)
                ->where('status', 'pending')
                ->update(['status' => 'paid']);
        }

        return response()->json(['status' => 'success']);
    }
}