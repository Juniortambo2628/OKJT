<?php

namespace Okjt\Kit\Messaging\WhatsApp;

/**
 * WhatsApp for tests: remembers each message, and can be told to refuse.
 *
 *   $this->app->instance(WhatsAppGateway::class, $fake = new FakeWhatsAppGateway);
 */
class FakeWhatsAppGateway implements WhatsAppGateway
{
    /** @var list<array{to: string, template: string, params: list<string>, language: string}> */
    public array $sent = [];

    public ?string $refuse = null;

    public bool $configured = true;

    public function isConfigured(): bool
    {
        return $this->configured;
    }

    public function delivers(): bool
    {
        return true;
    }

    public function sendTemplate(string $to, string $template, array $params, string $language): ?string
    {
        if ($this->refuse !== null) {
            throw new WhatsAppException($this->refuse);
        }
        $this->sent[] = compact('to', 'template', 'params', 'language');

        return 'wamid.fake-'.count($this->sent);
    }
}
