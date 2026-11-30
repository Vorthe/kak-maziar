<?php

namespace App\Http\Controllers;

use App\Jobs\ExpireClassRequest;
use App\Models\ClassRequest;
use App\Models\User;
use App\Notifications\ClassRequestedNotification;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClassRequestController extends Controller
{
    /**
     * Create a new class request for the authenticated user.
     *
     * Uses a Redis cache lock to prevent two concurrent requests
     * from claiming the same proposed time, and enqueues an expiry
     * job plus a queued notification for the teacher/admin.
     */
    public function request(Request $request): JsonResponse
    {
        $request->validate([
            'status' => ['sometimes', 'string', 'in:new,proposed,confirmed'],
            'proposed_time' => ['nullable', 'date'],
        ]);

        // Prevent creating multiple active requests
        if (ClassRequest::where('user_id', $request->user()->id)->whereIn('status', ['new', 'proposed', 'confirmed'])->exists()) {
            return response()->json(['message' => 'You already have an active class request.'], 400);
        }

        // Acquire a short-lived lock keyed on the proposed time.
        $classRequest = Cache::lock('booking_time_' . $request->proposed_time, 10)->get(function () use ($request) {
            return ClassRequest::create([
                'user_id' => $request->user()->id,
                'status' => 'new',
            ]);
        });

        // If the lock could not be acquired, someone else already claimed
        // this time slot.
        if ($classRequest === false) {
            return response()->json([
                'message' => 'This time slot was just booked by someone else. Please choose another.',
            ], 409);
        }

        // After the request is created, enqueue a job to cancel it if it
        // remains 'new' (unconfirmed) after 10 minutes.
        ExpireClassRequest::dispatch($classRequest)->delay(now()->addMinutes(10));

        // Notify every teacher/admin asynchronously about the new request.
        $teachers = User::where('role', 'teacher')->get();
        Notification::send($teachers, new ClassRequestedNotification($classRequest));

        return response()->json($classRequest, 201);
    }

    /** Return all class requests for the authenticated user. */
    public function myRequests(Request $request): JsonResponse
    {
        $classRequests = ClassRequest::where('user_id', $request->user()->id)
            ->latest('id')
            ->get();

        return response()->json($classRequests);
    }

    /** Confirm the given class request (ownership enforced). */
    public function confirm(Request $request, ClassRequest $classRequest): JsonResponse
    {
        if ($classRequest->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $classRequest->update([
            'status' => 'confirmed',
        ]);

        return response()->json($classRequest);
    }
}
