<?php

namespace App\Notifications;

use App\Models\ClassRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ClassRequestedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    /** @var \App\Models\ClassRequest */
    protected $classRequest;

    /**
     * Create a new notification instance.
     */
    public function __construct(ClassRequest $classRequest)
    {
        $this->classRequest = $classRequest;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @param  mixed  $notifiable
     */
    public function via($notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New Class Request — ' . $this->classRequest->user->name)
            ->line('A new class request has been submitted for review.')
            ->line('Student: ' . $this->classRequest->user->name)
            ->line('Status: ' . $this->classRequest->status)
            ->line('Please review this request in the admin panel.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @param  mixed  $notifiable
     */
    public function toArray($notifiable): array
    {
        return [
            'class_request_id' => $this->classRequest->id,
            'student_id' => $this->classRequest->user_id,
            'status' => $this->classRequest->status,
        ];
    }
}
