<?php

namespace Tests\Feature;

use App\Models\Attempt;
use App\Models\Question;
use App\Models\User;
use Database\Factories\OptionFactory;
use Database\Factories\QuestionFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PlacementTestTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Create a question with one correct and one incorrect option.
     */
    private function createQuestion(): Question
    {
        $question = QuestionFactory::new()->create();

        OptionFactory::new()->create([
            'question_id' => $question->id,
            'text' => 'Correct answer',
            'is_correct' => true,
        ]);

        OptionFactory::new()->create([
            'question_id' => $question->id,
            'text' => 'Wrong answer',
            'is_correct' => false,
        ]);

        return $question;
    }

    /**
     * Create a set of questions, each with one correct option.
     *
     * @return Question[]
     */
    private function createQuestions(int $count): array
    {
        return collect(range(1, $count))
            ->map(fn (int $index) => $this->createQuestion())
            ->all();
    }

    /**
     * Build the answer payload for a set of questions.
     *
     * @param  Question[]  $questions
     * @param  int[]  $correctQuestionIndexes
     * @return array<int, array{question_id: int, option_id: int}>
     */
    private function buildAnswers(array $questions, array $correctQuestionIndexes = []): array
    {
        $correctQuestionIndexes = array_flip($correctQuestionIndexes);

        return collect($questions)->values()->map(function (Question $question, int $index) use ($correctQuestionIndexes) {
            $isCorrect = isset($correctQuestionIndexes[$index]);

            return [
                'question_id' => $question->id,
                'option_id' => $question->options
                    ->where('is_correct', $isCorrect)
                    ->first()
                    ->id,
            ];
        })->all();
    }

    /**
     * An unauthenticated user cannot fetch the questions.
     */
    public function test_guest_cannot_fetch_the_questions(): void
    {
        $response = $this->getJson('/api/test/questions');

        $response->assertUnauthorized();
    }

    /**
     * An authenticated user can fetch the questions and their options.
     */
    public function test_authenticated_user_can_fetch_the_questions(): void
    {
        $user = User::factory()->create();
        $questions = $this->createQuestions(2);

        $response = $this->actingAs($user, 'sanctum')->getJson('/api/test/questions');

        $response->assertOk()
            ->assertJsonCount(2, 'questions')
            ->assertJsonStructure([
                'questions' => [
                    '*' => [
                        'id',
                        'text',
                        'type',
                        'options' => [
                            '*' => ['id', 'text'],
                        ],
                    ],
                ],
            ]);

        foreach ($response->json('questions') as $payload) {
            $this->assertCount(2, $payload['options']);
            $this->assertContains($payload['id'], array_column($questions, 'id'));
        }
    }

    /**
     * An authenticated user can submit answers and receive a calculated score and level.
     */
    public function test_authenticated_user_can_submit_answers_and_receive_a_score_and_level(): void
    {
        $user = User::factory()->create();
        $questions = $this->createQuestions(26);

        // 20 correct answers puts the user in the B2 band (20 <= score < 26).
        $answers = $this->buildAnswers(
            $questions,
            range(0, 19),
        );

        $response = $this->actingAs($user, 'sanctum')
            ->postJson('/api/test/submit', ['answers' => $answers]);

        $response->assertOk()
            ->assertJsonPath('score', 20)
            ->assertJsonPath('level', 'B2');

        $this->assertDatabaseHas('attempts', [
            'user_id' => $user->id,
            'score' => 20,
            'level' => 'B2',
        ]);
        $this->assertDatabaseCount('attempt_answers', 26);
    }

    /**
     * An authenticated user cannot take the test twice.
     */
    public function test_authenticated_user_cannot_take_the_test_twice(): void
    {
        $user = User::factory()->create();
        $questions = $this->createQuestions(3);

        $answers = $this->buildAnswers($questions, range(0, 2));

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/test/submit', ['answers' => $answers])
            ->assertOk()
            ->assertJsonPath('score', 3)
            ->assertJsonPath('level', 'A1');

        $secondAttempt = $this->actingAs($user, 'sanctum')
            ->postJson('/api/test/submit', ['answers' => $answers]);

        $secondAttempt->assertStatus(400)
            ->assertJsonPath('message', 'You have already taken the test.');

        $this->assertSame(1, Attempt::where('user_id', $user->id)->count());
        $this->assertDatabaseCount('attempt_answers', 3);
    }

    /**
     * An unauthenticated user cannot submit answers.
     */
    public function test_guest_cannot_submit_answers(): void
    {
        $question = $this->createQuestion();
        $answers = $this->buildAnswers([$question], [0]);

        $response = $this->postJson('/api/test/submit', ['answers' => $answers]);

        $response->assertUnauthorized();
        $this->assertDatabaseCount('attempts', 0);
    }
}