<?php

namespace Okjt\Kit\Messaging\Sms;

use Illuminate\Database\Eloquent\Model;
use Okjt\Kit\Messaging\MessageLog;
use Okjt\Kit\Payments\Mpesa\Mpesa;
use Okjt\Kit\Switches\Switches;
use Throwable;

/**
 * Texting people, lifted from Wisdom Nursery's alerts. Off until the switch
 * named in okjt.sms.switch is declared and on. Every attempt goes in the
 * message log: sent, failed (with the provider's reason) or skipped (SMS
 * off or not set up: nothing to retry).
 *
 *   app(Sms::class)->queue('0712 345 678', 'Your order is ready.', 'order_ready', $order);
 */
class Sms
{
    public function __construct(private SmsGateway $gateway) {}

    public function isOn(): bool
    {
        return Switches::on((string) config('okjt.sms.switch', 'sms'));
    }

    /** On and set up: a text would actually go out. */
    public function isReady(): bool
    {
        return $this->isOn() && $this->gateway->isConfigured();
    }

    /** Sent in the background (retried), after the current transaction commits. */
    public function queue(string $phone, string $message, ?string $event = null, ?Model $subject = null): void
    {
        SendSms::dispatch($phone, $message, $event, $subject);
    }

    /**
     * Send now and log it. Returns the log entry; throws SmsException when the
     * provider refused (logged as failed first), so a queued send is retried.
     */
    public function send(string $phone, string $message, ?string $event = null, ?Model $subject = null): MessageLog
    {
        $number = self::number($phone);
        $log = fn (string $status, ?string $id = null, ?string $error = null) => MessageLog::create([
            'channel' => 'sms',
            'recipient' => $number ?? mb_substr($phone, 0, 40),
            'event' => $event,
            'subject_type' => $subject?->getMorphClass(),
            'subject_id' => $subject?->getKey(),
            'body' => $message,
            'status' => $status,
            'provider_message_id' => $id,
            'error' => $error ? mb_substr($error, 0, 1000) : null,
        ]);

        if ($number === null) {
            return $log(MessageLog::FAILED, null, 'Not a phone number we can text.');
        }
        if (! $this->isOn()) {
            return $log(MessageLog::SKIPPED, null, 'SMS is switched off.');
        }
        if (! $this->gateway->isConfigured()) {
            return $log(MessageLog::SKIPPED, null, "SMS isn't set up.");
        }

        try {
            return $log(MessageLog::SENT, $this->gateway->send($number, $message));
        } catch (Throwable $e) {
            $log(MessageLog::FAILED, null, $e->getMessage());
            throw $e instanceof SmsException ? $e : new SmsException($e->getMessage(), 0, $e);
        }
    }

    /**
     * A number to text, digits with the country code: Kenyan numbers in any
     * usual form (0712…, +254 712…, 712…) become 2547…/2541…; others must
     * already carry their country code (8 to 15 digits, "+" optional).
     */
    public static function number(?string $phone): ?string
    {
        if ($kenyan = Mpesa::msisdn($phone)) {
            return $kenyan;
        }
        $raw = trim((string) $phone);
        $digits = preg_replace('/\D+/', '', $raw);

        return str_starts_with($raw, '+') && preg_match('/^[1-9]\d{7,14}$/', $digits) ? $digits : null;
    }
}
