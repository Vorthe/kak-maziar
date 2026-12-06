<?php

namespace Tests\Feature;

use App\Models\Attempt;
use App\Models\User;
use Database\Factories\OptionFactory;
use Database\Factories\QuestionFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LevelCalculationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Create a question with one correct and one incorrect option.
     *
     * @return array{0: \App\Models\Question, 1: \App\Models\Option, 2: \App\Models\Option}
     */
    private function createQuestion(): array
    {
        $question = QuestionFactory::new()->create();

        $correct = OptionFactory::new()->create([
            'question_id' => $question->id,
            'is_correct' => true,
        ]);

        $incorrect = OptionFactory::new()->create([
            'question_id' => $question->id,
            'is_correct' => false,
        ]);

        return [$question, $correct, $incorrect];
    }

    /**
     * Zero correct answers must map to the A1 level.
     */
    public function test_zero_correct_answers_return_the_a1_level(): void
    {
        $user = User::factory()->create();

        $answers = [];

        for ($i = 0; $i < 3; $i++) {
            [, , $incorrect] = $this->createQuestion();

            $answers[] = [
                'question_id' => $incorrect->question_id,
                'option_id' => $incorrect->id,
            ];
        }

        $response = $this->actingAs($user, 'sanctum')
            ->postJson('/api/test/submit', ['answers' => $answers]);

        $response->assertOk()
            ->assertJsonPath('score', 0)
            ->assertJsonPath('level', 'A1');

        $attempt = Attempt::where('user_id', $user->id)->sole();

        $this->assertSame(0, $attempt->score);
        $this->assertSame('A1', $attempt->level);
        $this->assertSame(3, $attempt->answers()->count());
    }

    /**
     * Answering every question correctly must map to the C1 level.
     *
     * The endpoint scores raw correct answers (26 is the top band),
     * so all 26 questions must be answered correctly.
     */
    public function test_all_correct_answers_return_the_c1_level(): void
    {
        $user = User::factory()->create();

        $answers = [];

        for ($i = 0; $i < 26; $i++) {
            [, $correct] = $this->createQuestion();

            $answers[] = [
                'question_id' => $correct->question_id,
                'option_id' => $correct->id,
            ];
        }

        $response = $this->actingAs($user, 'sanctum')
            ->postJson('/api/test/submit', ['answers' => $answers]);

        $response->assertOk()
            ->assertJsonPath('score', 26)
            ->assertJsonPath('level', 'C1');

        $attempt = Attempt::where('user_id', $user->id)->sole();

        $this->assertSame(26, $attempt->score);
        $this->assertSame('C1', $attempt->level);
        $this->assertSame(26, $attempt->answers()->count());
        $this->assertSame(1, Attempt::where('user_id', $user->id)->count());
    }
}