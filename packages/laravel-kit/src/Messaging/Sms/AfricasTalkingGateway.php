<?php

namespace Okjt\Kit\Messaging\Sms;

use Illuminate\Support\Facades\Http;

/**
 * SMS through Africa's Talking, lifted from Wisdom Nursery. Sandbox first
 * (messages reach the simulator only); okjt.sms.env = production to go live.
 */
class AfricasTalkingGateway implements SmsGateway
{
    public function isConfigured(): bool
    {
        return filled(config('okjt.sms.api_key')) && filled(config('okjt.sms.username'));
    }

    public function send(string $phone, string $message): ?string
    {
        if (! $this->isConfigured()) {
            throw new SmsException("SMS isn't set up (okjt.sms.username and api_key).");
        }

        $env = config('okjt.sms.env') === 'production' ? 'production' : 'sandbox';
        $base = rtrim((string) config("okjt.sms.base_urls.{$env}"), '/');
        $response = Http::asForm()->acceptJson()->timeout((int) config('okjt.sms.http_timeout', 20))
            ->withHeaders(['apiKey' => (string) config('okjt.sms.api_key')])
            ->post($base.'/version1/messaging', array_filter([
                'username' => config('okjt.sms.username'),
                'to' => '+'.ltrim($phone, '+'),
                'message' => $message,
                'from' => config('okjt.sms.sender_id') ?: null,
            ]));

        $recipient = $response->json('SMSMessageData.Recipients.0');
        if (! $response->successful() || ! in_array($recipient['status'] ?? null, ['Success', 'Sent', 'Queued'], true)) {
            throw new SmsException('SMS not sent: '.($recipient['status'] ?? $response->json('SMSMessageData.Message') ?? 'HTTP '.$response->status()));
        }

        return $recipient['messageId'] ?? null;
    }
}
