<?php

namespace Okjt\Kit\Messaging\WhatsApp;

use Okjt\Kit\Health\Check;
use Okjt\Kit\Messaging\MessageLog;

/** For the health page (okjt.health.checks: ['whatsapp' => WhatsAppCheck::class]). From Wisdom Nursery. */
class WhatsAppCheck
{
    public function __invoke(WhatsApp $whatsapp, WhatsAppGateway $gateway): Check
    {
        if (! $whatsapp->isOn()) {
            return Check::ok('Switched off.');
        }
        if (! $gateway->isConfigured()) {
            return Check::warning('Switched on but not set up: no WhatsApp messages go out.');
        }
        if (! $gateway->delivers()) {
            return Check::warning('Logged only, until Meta approves the templates.');
        }
        $day = MessageLog::query()->where('channel', 'whatsapp')->where('created_at', '>=', now()->subDay());
        $failed = (clone $day)->where('status', MessageLog::FAILED)->count();
        $sent = (clone $day)->where('status', MessageLog::SENT)->count();

        return $failed > 0
            ? Check::warning("{$failed} failed and {$sent} sent in the last 24 hours.")
            : Check::ok("Live; {$sent} sent in the last 24 hours.");
    }
}
