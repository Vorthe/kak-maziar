<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\User;
use Database\Factories\ArticleFactory;
use Database\Factories\CategoryFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A student must not be able to enter the Filament admin panel.
     */
    public function test_student_cannot_access_filament_admin_panel(): void
    {
        $student = User::factory()->create(['role' => 'student']);

        $response = $this->actingAs($student)->get('/admin');

        $response->assertForbidden();
    }

    /**
     * A teacher must be able to enter the Filament admin panel.
     */
    public function test_teacher_can_access_filament_admin_panel(): void
    {
        $teacher = User::factory()->create(['role' => 'teacher']);

        $response = $this->actingAs($teacher)->get('/admin');

        $response->assertOk();
    }

    /**
     * A malicious slug must be treated as a literal value and return 404,
     * never a database error or another article's data.
     */
    public function test_malicious_article_slug_returns_404_instead_of_a_database_error(): void
    {
        $category = CategoryFactory::new()->create();

        ArticleFactory::new()->create([
            'category_id' => $category->id,
            'title' => 'Legitimate article',
            'slug' => 'legitimate-article',
            'is_published' => true,
        ]);

        $payload = "' OR 1=1 --";

        $response = $this->getJson('/api/articles/' . rawurlencode($payload));

        $response->assertNotFound();

        // The legitimate article must still be there, and the injection
        // must not have dumped every row.
        $this->assertSame(1, Article::count());
        $this->assertDatabaseHas('articles', [
            'slug' => 'legitimate-article',
        ]);
    }
}