<?php

namespace Tests\Feature;

use Database\Factories\ArticleFactory;
use Database\Factories\CategoryFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ArticleTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A guest can browse the list of published articles.
     */
    public function test_guest_can_fetch_the_list_of_published_articles(): void
    {
        $category = CategoryFactory::new()->create();

        ArticleFactory::new()->create([
            'category_id' => $category->id,
            'title' => 'Getting Started With Laravel',
            'slug' => 'getting-started-with-laravel',
        ]);

        ArticleFactory::new()->create([
            'category_id' => $category->id,
            'title' => 'Advanced Eloquent Techniques',
            'slug' => 'advanced-eloquent-techniques',
        ]);

        $response = $this->getJson('/api/articles');

        $response->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonFragment(['title' => 'Getting Started With Laravel'])
            ->assertJsonFragment(['title' => 'Advanced Eloquent Techniques']);

        $response->assertJsonPath('data.0.category.id', $category->id);
    }

    /**
     * A guest can view a single published article by its slug.
     */
    public function test_guest_can_view_a_single_article_by_slug(): void
    {
        $category = CategoryFactory::new()->create(['name' => 'Programming', 'slug' => 'programming']);

        $article = ArticleFactory::new()->create([
            'category_id' => $category->id,
            'title' => 'Understanding Laravel Pipelines',
            'slug' => 'understanding-laravel-pipelines',
            'content' => 'Pipelines are a great way to pass data through a series of callbacks.',
            'level' => 'B2',
        ]);

        $response = $this->getJson('/api/articles/understanding-laravel-pipelines');

        $response->assertOk()
            ->assertJsonPath('id', $article->id)
            ->assertJsonPath('slug', 'understanding-laravel-pipelines')
            ->assertJsonPath('title', 'Understanding Laravel Pipelines')
            ->assertJsonPath('content', 'Pipelines are a great way to pass data through a series of callbacks.')
            ->assertJsonPath('level', 'B2')
            ->assertJsonPath('category.name', 'Programming');

        // The model has no `is_published` cast, so the raw 1/0 flag is serialized;
        // assert it is truthy rather than a strict boolean.
        $this->assertTrue((bool) $response->json('is_published'));
    }

    /**
     * Fetching a slug that does not exist returns a 404.
     */
    public function test_fetching_a_non_existent_article_returns_404(): void
    {
        $response = $this->getJson('/api/articles/this-slug-does-not-exist');

        $response->assertNotFound()
            ->assertJsonPath('message', 'Article not found.');
    }

    /**
     * Unpublished articles are excluded from the list.
     */
    public function test_unpublished_articles_are_not_returned_in_the_list(): void
    {
        $category = CategoryFactory::new()->create();

        ArticleFactory::new()->create([
            'category_id' => $category->id,
            'title' => 'Published Article',
            'slug' => 'published-article',
        ]);

        ArticleFactory::new()->unpublished()->create([
            'category_id' => $category->id,
            'title' => 'Secret Draft Article',
            'slug' => 'secret-draft-article',
        ]);

        $response = $this->getJson('/api/articles');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Published Article')
            ->assertJsonMissing(['title' => 'Secret Draft Article']);
    }

    /**
     * An unpublished article is not reachable through the single-article route.
     */
    public function test_unpublished_article_cannot_be_viewed_directly(): void
    {
        $category = CategoryFactory::new()->create();

        ArticleFactory::new()->unpublished()->create([
            'category_id' => $category->id,
            'title' => 'Secret Draft Article',
            'slug' => 'secret-draft-article',
        ]);

        $this->getJson('/api/articles/secret-draft-article')
            ->assertNotFound()
            ->assertJsonPath('message', 'Article not found.');
    }
}