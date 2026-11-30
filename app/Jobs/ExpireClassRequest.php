<?php

namespace App\Jobs;

use App\Models\ClassRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\SerializesModels;

class ExpireClassRequest implements ShouldQueue
{
    use Queueable, SerializesModels;

    /** @var \App\Models\ClassRequest */
    protected $classRequest;

    /**
     * Create a new job instance.
     */
    public function __construct(ClassRequest $classRequest)
    {
        $this->classRequest = $classRequest;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // Reconcile in case the request was already confirmed by the teacher
        // or cancelled before the timeout elapsed.
        if ($this->classRequest->status === 'new') {
            $this->classRequest->delete();
        }
    }
}
