<?php

namespace Okjt\Kit\Messaging;

use Illuminate\Database\Eloquent\MassPrunable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/**
 * One message to one person on one channel (sms and whatsapp; email can
 * share it), from Wisdom Nursery's notification log: every attempt is kept,
 * so a missed alert can be traced. Holds phone numbers and message text, so
 * it is cleared after okjt.messaging.keep_days (model:prune, or the
 * MessageLogRetention rule).
 */
class MessageLog extends Model
{
    use MassPrunable;

    public const SENT = 'sent';

    public const FAILED = 'failed';

    public const SKIPPED = 'skipped';

    /** Written to the app log instead of sent (WhatsApp before Meta approves the templates). */
    public const LOGGED = 'logged';

    protected $table = 'okjt_message_log';

    protected $guarded = ['id'];

    public function subject(): MorphTo
    {
        return $this->morphTo();
    }

    public function prunable()
    {
        $days = config('okjt.messaging.keep_days', 365);

        return $days ? static::where('created_at', '<', now()->subDays((int) $days)) : static::whereRaw('1 = 0');
    }
}
