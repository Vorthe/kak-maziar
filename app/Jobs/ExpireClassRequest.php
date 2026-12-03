<?php

namespace App\Jobs;

use App\Models\ClassRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class ExpireClassRequest implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $classRequest;

    public function __construct(ClassRequest $classRequest)
    {
        $this->classRequest = $classRequest;
    }

    public function handle(): void
    {
        // اگر وضعیت هنوز pending (یا همون new) بود، یعنی کاربر پرداخت نکرده
        if ($this->classRequest->status === 'new') {
            $this->classRequest->update(['status' => 'cancelled']);
        }
    }
}
