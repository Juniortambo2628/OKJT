<?php

namespace Okjt\Kit\Messaging\Sms;

/**
 * SMS for tests: remembers each text, and can be told to refuse.
 *
 *   $this->app->instance(SmsGateway::class, $fake = new FakeSmsGateway);
 */
class FakeSmsGateway implements SmsGateway
{
    /** @var list<array{phone: string, message: string}> */
    public array $sent = [];

    public ?string $refuse = null;

    public bool $configured = true;

    public function isConfigured(): bool
    {
        return $this->configured;
    }

    public function send(string $phone, string $message): ?string
    {
        if ($this->refuse !== null) {
            throw new SmsException($this->refuse);
        }
        $this->sent[] = compact('phone', 'message');

        return 'fake-sms-'.count($this->sent);
    }
}
