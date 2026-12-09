<?php

namespace Okjt\Kit\Messaging\Sms;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

/** One text in the background: three tries, 30 s then 2 min apart; each attempt logged. */
class SendSms implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public array $backoff = [30, 120];

    public function __construct(public string $phone, public string $message, public ?string $event = null, public ?Model $subject = null)
    {
        $this->afterCommit();
    }

    public function handle(Sms $sms): void
    {
        $sms->send($this->phone, $this->message, $this->event, $this->subject);
    }
}
