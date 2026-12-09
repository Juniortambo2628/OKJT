<?php

namespace Okjt\Kit\Messaging\WhatsApp;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

/** One WhatsApp message in the background: three tries, 30 s then 2 min apart; each attempt logged. */
class SendWhatsApp implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public array $backoff = [30, 120];

    public function __construct(
        public string $phone,
        public string $template,
        public array $params = [],
        public ?string $event = null,
        public ?Model $subject = null,
        public ?string $body = null,
    ) {
        $this->afterCommit();
    }

    public function handle(WhatsApp $whatsapp): void
    {
        $whatsapp->send($this->phone, $this->template, $this->params, $this->event, $this->subject, $this->body);
    }
}
