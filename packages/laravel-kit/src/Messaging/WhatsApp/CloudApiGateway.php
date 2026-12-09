<?php

namespace Okjt\Kit\Messaging\WhatsApp;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

/**
 * Meta's WhatsApp Cloud API, lifted from Wisdom Nursery. Sends from the
 * business's own number (okjt.whatsapp.phone_number_id) with its own
 * access token: each client has its own WhatsApp Business account.
 */
class CloudApiGateway implements WhatsAppGateway
{
    public function isConfigured(): bool
    {
        return filled(config('okjt.whatsapp.token')) && filled(config('okjt.whatsapp.phone_number_id'));
    }

    public function delivers(): bool
    {
        return true;
    }

    public function sendTemplate(string $to, string $template, array $params, string $language): ?string
    {
        if (! $this->isConfigured()) {
            throw new WhatsAppException("WhatsApp isn't set up (okjt.whatsapp.token and phone_number_id).");
        }

        $version = config('okjt.whatsapp.api_version', 'v21.0');
        $response = Http::withToken((string) config('okjt.whatsapp.token'))->acceptJson()->timeout((int) config('okjt.whatsapp.http_timeout', 20))
            ->post("https://graph.facebook.com/{$version}/".config('okjt.whatsapp.phone_number_id').'/messages', [
                'messaging_product' => 'whatsapp',
                'to' => ltrim($to, '+'),
                'type' => 'template',
                'template' => [
                    'name' => $template,
                    'language' => ['code' => $language],
                    'components' => $params === [] ? [] : [[
                        'type' => 'body',
                        // Template parameters may not hold new lines, tabs or long runs of spaces.
                        'parameters' => array_map(fn ($p) => ['type' => 'text', 'text' => Str::limit(trim(preg_replace('/\s+/', ' ', (string) $p)), 1000)], array_values($params)),
                    ]],
                ],
            ]);

        if (! $response->successful()) {
            throw new WhatsAppException('WhatsApp not sent: '.($response->json('error.message') ?? 'HTTP '.$response->status()));
        }

        return $response->json('messages.0.id');
    }
}
