<?php

namespace Okjt\Kit\Messaging;

use Okjt\Kit\Privacy\RetentionRule;

/** The message log, older than okjt.messaging.keep_days (null keeps it). Add it to okjt.privacy.retention. */
class MessageLogRetention implements RetentionRule
{
    public function label(): string
    {
        return 'Text and WhatsApp messages sent';
    }

    public function period(): ?string
    {
        $days = config('okjt.messaging.keep_days', 365);

        return $days ? (int) $days.' '.((int) $days === 1 ? 'day' : 'days').' after they were sent' : null;
    }

    public function due(): int
    {
        return (new MessageLog)->prunable()->count();
    }

    public function purge(): int
    {
        return (new MessageLog)->prunable()->delete();
    }
}
