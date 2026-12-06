<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_user_can_update_their_profile(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->putJson('/api/profile', [
            'name' => 'Updated Name',
            'email' => 'updated@example.com',
        ]);

        $response->assertOk()
            ->assertJsonPath('user.name', 'Updated Name')
            ->assertJsonPath('user.email', 'updated@example.com');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Updated Name',
            'email' => 'updated@example.com',
        ]);
    }

    public function test_email_is_unique_except_for_the_current_user(): void
    {
        $user = User::factory()->create();
        User::factory()->create(['email' => 'taken@example.com']);

        $this->actingAs($user, 'sanctum')->putJson('/api/profile', [
            'name' => $user->name,
            'email' => 'taken@example.com',
        ])->assertStatus(422)->assertJsonValidationErrors('email');

        $this->actingAs($user, 'sanctum')->putJson('/api/profile', [
            'name' => $user->name,
            'email' => $user->email,
        ])->assertOk();
    }

    public function test_a_user_can_update_their_password_with_the_correct_current_password(): void
    {
        $user = User::factory()->create(['password' => Hash::make('old-password')]);

        $response = $this->actingAs($user, 'sanctum')->putJson('/api/profile/password', [
            'current_password' => 'old-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

        $response->assertOk();
        $this->assertTrue(Hash::check('new-password', $user->fresh()->password));
    }

    public function test_a_user_cannot_update_their_password_with_a_wrong_current_password(): void
    {
        $user = User::factory()->create(['password' => Hash::make('old-password')]);

        $response = $this->actingAs($user, 'sanctum')->putJson('/api/profile/password', [
            'current_password' => 'wrong-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

        $response->assertStatus(422)->assertJsonValidationErrors('current_password');
        $this->assertTrue(Hash::check('old-password', $user->fresh()->password));
    }

    public function test_a_user_can_upload_an_avatar(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/profile/avatar', [
            'avatar' => UploadedFile::fake()->image('avatar.png'),
        ]);

        $response->assertOk()->assertJsonStructure(['avatar']);

        $path = $user->fresh()->avatar;
        $this->assertNotNull($path);
        Storage::disk('public')->assertExists($path);
        $this->assertStringContainsString('avatars/', $path);
        $this->assertStringContainsString($path, $response->json('avatar'));
    }

    public function test_uploading_a_new_avatar_deletes_the_previous_one(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['avatar' => 'avatars/old-avatar.jpg']);
        Storage::disk('public')->put('avatars/old-avatar.jpg', 'old contents');

        $this->actingAs($user, 'sanctum')->postJson('/api/profile/avatar', [
            'avatar' => UploadedFile::fake()->image('avatar.png'),
        ])->assertOk();

        Storage::disk('public')->assertMissing('avatars/old-avatar.jpg');
        $this->assertNotSame('avatars/old-avatar.jpg', $user->fresh()->avatar);
    }

    public function test_a_avatar_must_be_an_image(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')->postJson('/api/profile/avatar', [
            'avatar' => UploadedFile::fake()->create('document.pdf', 100, 'application/pdf'),
        ])->assertStatus(422)->assertJsonValidationErrors('avatar');

        $this->assertNull($user->fresh()->avatar);
    }
}