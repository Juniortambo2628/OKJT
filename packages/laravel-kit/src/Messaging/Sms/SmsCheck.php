<?php

namespace Okjt\Kit\Messaging\Sms;

use Okjt\Kit\Health\Check;
use Okjt\Kit\Messaging\MessageLog;

/**
 * For the health page (okjt.health.checks: ['sms' => SmsCheck::class]):
 * whether texts can go out, and how the last day went. From Wisdom Nursery.
 */
class SmsCheck
{
    public function __invoke(Sms $sms, SmsGateway $gateway): Check
    {
        if (! $sms->isOn()) {
            return Check::ok('Switched off.');
        }
        if (! $gateway->isConfigured()) {
            return Check::warning("Switched on but not set up: no texts go out.");
        }
        $day = MessageLog::query()->where('channel', 'sms')->where('created_at', '>=', now()->subDay());
        $failed = (clone $day)->where('status', MessageLog::FAILED)->count();
        $sent = (clone $day)->where('status', MessageLog::SENT)->count();
        if ($failed > 0) {
            return Check::warning("{$failed} failed and {$sent} sent in the last 24 hours.");
        }
        if (config('okjt.sms.env') !== 'production') {
            return app()->isProduction() ? Check::error('Sandbox: texts reach the simulator only.') : Check::ok('Sandbox: texts reach the simulator only.');
        }

        return Check::ok("Live; {$sent} sent in the last 24 hours.");
    }
}
