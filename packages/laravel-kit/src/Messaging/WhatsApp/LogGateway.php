<?php

namespace Okjt\Kit\Messaging\WhatsApp;

use Illuminate\Support\Facades\Log;

/**
 * Until Meta approves the templates: each message is written to the app log
 * (and the message log, as "logged") instead of sent. From Wisdom Nursery.
 */
class LogGateway implements WhatsAppGateway
{
    public function isConfigured(): bool
    {
        return true;
    }

    public function delivers(): bool
    {
        return false;
    }

    public function sendTemplate(string $to, string $template, array $params, string $language): ?string
    {
        Log::info('WhatsApp message (log gateway)', ['template' => $template, 'params' => count($params)]);

        return null;
    }
}
