<?php

namespace Database\Seeders;

use App\Models\Option;
use App\Models\Question;
use Illuminate\Database\Seeder;

class TestSeeder extends Seeder
{
    public function run(): void
    {
        $questions = [
            ['text' => 'I ___ a student. (A1)', 'type' => 'grammar', 'correct' => 'am', 'wrong' => ['is', 'are', 'be']],
            ['text' => 'She ___ to school every day. (A2)', 'type' => 'grammar', 'correct' => 'goes', 'wrong' => ['go', 'going', 'gone']],
            ['text' => 'I have lived here ___ 2010. (B1)', 'type' => 'grammar', 'correct' => 'since', 'wrong' => ['for', 'from', 'at']],
            ['text' => 'If I ___ you, I would apply for that job. (B2)', 'type' => 'grammar', 'correct' => 'were', 'wrong' => ['was', 'am', 'be']],
        ];

        foreach ($questions as $q) {
            $question = Question::create([
                'text' => $q['text'],
                'type' => $q['type'],
            ]);

            // Correct Option
            Option::create([
                'question_id' => $question->id,
                'text' => $q['correct'],
                'is_correct' => true,
            ]);

            // Wrong Options
            foreach ($q['wrong'] as $wrong) {
                Option::create([
                    'question_id' => $question->id,
                    'text' => $wrong,
                    'is_correct' => false,
                ]);
            }
        }
    }
}
