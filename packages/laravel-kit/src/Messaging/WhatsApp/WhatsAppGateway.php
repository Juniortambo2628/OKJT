<?php

namespace Okjt\Kit\Messaging\WhatsApp;

/**
 * Whoever delivers the WhatsApp message. Business-started messages must use
 * a template Meta has approved; throws WhatsAppException when not sent.
 */
interface WhatsAppGateway
{
    /** Ready to send: token and phone number set. */
    public function isConfigured(): bool;

    /** Messages really leave (false for the log gateway, used until Meta approves the templates). */
    public function delivers(): bool;

    /**
     * @param  list<string>  $params  the template's body parameters {{1}}, {{2}}…
     * @return string|null the provider's message id
     */
    public function sendTemplate(string $to, string $template, array $params, string $language): ?string;
}
