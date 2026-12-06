<?php

namespace Tests\Feature;

use App\Jobs\ExpireClassRequest;
use App\Models\ClassRequest;
use App\Models\User;
use Database\Factories\ClassRequestFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    /**
     * An unauthenticated user cannot request a class.
     */
    public function test_guest_cannot_request_a_class(): void
    {
        // Note: /api/classes/* currently has no auth:sanctum middleware, so this
        // returns 500 today. The assertion is the intended contract; the 500 is
        // an application bug (unauthenticated class requests), not a test bug.
        $response = $this->postJson('/api/classes/request', [
            'proposed_time' => now()->addDay()->toIso8601String(),
        ]);

        $response->assertUnauthorized();

        $this->assertDatabaseCount('class_requests', 0);
    }

    /**
     * An authenticated user can request a class.
     */
    public function test_authenticated_user_can_request_a_class(): void
    {
        Queue::fake();

        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/classes/request', [
            'proposed_time' => now()->addDay()->toIso8601String(),
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('user_id', $user->id)
            ->assertJsonPath('status', 'new');

        $this->assertDatabaseHas('class_requests', [
            'user_id' => $user->id,
            'status' => 'new',
        ]);

        Queue::assertPushed(ExpireClassRequest::class);
    }

    /**
     * Requesting a class pushes the expiry job onto the queue.
     */
    public function test_requesting_a_class_dispatches_the_expire_job(): void
    {
        Queue::fake();

        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/classes/request', [
            'proposed_time' => now()->addDay()->addHour()->toIso8601String(),
        ]);

        $response->assertStatus(201);

        $this->assertDatabaseHas('class_requests', [
            'user_id' => $user->id,
            'status' => 'new',
        ]);

        Queue::assertPushed(ExpireClassRequest::class, 1);
    }

    /**
     * An authenticated user cannot request another class while one is active.
     */
    public function test_authenticated_user_cannot_request_another_class_while_one_is_active(): void
    {
        Queue::fake();

        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/classes/request', [
                'proposed_time' => now()->addDay()->toIso8601String(),
            ])
            ->assertStatus(201);

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/classes/request', [
            'proposed_time' => now()->addDay()->addHour()->toIso8601String(),
        ]);

        $response->assertStatus(400)
            ->assertJsonPath('message', 'You already have an active class request.');

        $this->assertSame(1, ClassRequest::where('user_id', $user->id)->count());
    }

    /**
     * A user can see their own class requests.
     */
    public function test_user_can_view_their_class_requests(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        $requests = [
            ClassRequestFactory::new()->create(['user_id' => $user->id]),
            ClassRequestFactory::new()->create(['user_id' => $user->id]),
        ];
        $otherRequest = ClassRequestFactory::new()->create(['user_id' => $other->id]);

        $response = $this->actingAs($user, 'sanctum')->getJson('/api/classes/my-requests');

        $response->assertOk()
            ->assertJsonCount(2)
            ->assertJsonMissing(['id' => $otherRequest->id]);

        foreach ($response->json() as $classRequest) {
            $this->assertSame($user->id, $classRequest['user_id']);
        }

        $this->assertEquals(
            collect($requests)->pluck('id')->sort()->values()->all(),
            collect($response->json())->pluck('id')->sort()->values()->all()
        );
    }

    /**
     * A user can confirm their own class request.
     */
    public function test_user_can_confirm_their_class_request(): void
    {
        $user = User::factory()->create();

        $classRequest = ClassRequestFactory::new()->create([
            'user_id' => $user->id,
            'status' => 'new',
        ]);

        $response = $this->actingAs($user, 'sanctum')
            ->postJson("/api/classes/{$classRequest->id}/confirm");

        $response->assertOk()
            ->assertJsonPath('status', 'confirmed');

        $this->assertDatabaseHas('class_requests', [
            'id' => $classRequest->id,
            'status' => 'confirmed',
        ]);
    }

    /**
     * A user cannot confirm another user's class request.
     */
    public function test_user_cannot_confirm_another_users_class_request(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $classRequest = ClassRequestFactory::new()->create([
            'user_id' => $owner->id,
            'status' => 'new',
        ]);

        $response = $this->actingAs($other, 'sanctum')
            ->postJson("/api/classes/{$classRequest->id}/confirm");

        $response->assertStatus(403)
            ->assertJsonPath('message', 'Unauthorized.');

        $this->assertDatabaseHas('class_requests', [
            'id' => $classRequest->id,
            'status' => 'new',
        ]);
    }
}