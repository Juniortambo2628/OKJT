<?php

namespace Okjt\Kit\Messaging\Sms;

/** Whoever delivers the text (Africa's Talking by default). Throws SmsException when it isn't sent. */
interface SmsGateway
{
    /** Ready to send: keys and sender set. */
    public function isConfigured(): bool;

    /** @return string|null the provider's message id */
    public function send(string $phone, string $message): ?string;
}
