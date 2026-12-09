<?php

namespace Okjt\Kit\Messaging\WhatsApp;

use Illuminate\Database\Eloquent\Model;
use Okjt\Kit\Messaging\MessageLog;
use Okjt\Kit\Messaging\Sms\Sms;
use Okjt\Kit\Switches\Switches;
use Throwable;

/**
 * WhatsApp template messages, lifted from Wisdom Nursery's alerts. Off
 * until the switch named in okjt.whatsapp.switch is declared and on. A
 * template is named by the project's own key (okjt.whatsapp.templates maps
 * it to the name Meta approved), so renaming a template is a config change.
 * Every attempt goes in the message log: sent, logged (log gateway, before
 * Meta's approval), failed or skipped.
 *
 *   app(WhatsApp::class)->queue('0712 345 678', 'order_paid', [$order->number, ...], 'order_paid', $order, $smsText);
 */
class WhatsApp
{
    public function __construct(private WhatsAppGateway $gateway) {}

    public function isOn(): bool
    {
        return Switches::on((string) config('okjt.whatsapp.switch', 'whatsapp'));
    }

    /** On, set up, and really sending (not the log gateway). */
    public function isReady(): bool
    {
        return $this->isOn() && $this->gateway->isConfigured() && $this->gateway->delivers();
    }

    /** The name Meta approved for a project's template key. */
    public static function template(string $key): string
    {
        return (string) (config("okjt.whatsapp.templates.{$key}") ?: $key);
    }

    /** Sent in the background (retried), after the current transaction commits. */
    public function queue(string $phone, string $template, array $params = [], ?string $event = null, ?Model $subject = null, ?string $body = null): void
    {
        SendWhatsApp::dispatch($phone, $template, $params, $event, $subject, $body);
    }

    /**
     * Send now and log it. `body` is the same message in words for the log
     * (and for staff reading it); without it the template and its values
     * are logged. Throws WhatsAppException when Meta refused (logged as
     * failed first), so a queued send is retried.
     */
    public function send(string $phone, string $template, array $params = [], ?string $event = null, ?Model $subject = null, ?string $body = null): MessageLog
    {
        $number = Sms::number($phone);
        $name = self::template($template);
        $log = fn (string $status, ?string $id = null, ?string $error = null) => MessageLog::create([
            'channel' => 'whatsapp',
            'recipient' => $number ?? mb_substr($phone, 0, 40),
            'event' => $event ?? $template,
            'subject_type' => $subject?->getMorphClass(),
            'subject_id' => $subject?->getKey(),
            'body' => $body ?? $name.': '.implode(' | ', array_map('strval', $params)),
            'status' => $status,
            'provider_message_id' => $id,
            'error' => $error ? mb_substr($error, 0, 1000) : null,
        ]);

        if ($number === null) {
            return $log(MessageLog::FAILED, null, 'Not a phone number on WhatsApp.');
        }
        if (! $this->isOn()) {
            return $log(MessageLog::SKIPPED, null, 'WhatsApp is switched off.');
        }
        if (! $this->gateway->isConfigured()) {
            return $log(MessageLog::SKIPPED, null, "WhatsApp isn't set up.");
        }

        try {
            $id = $this->gateway->sendTemplate($number, $name, array_values($params), (string) config('okjt.whatsapp.language', 'en'));

            return $log($this->gateway->delivers() ? MessageLog::SENT : MessageLog::LOGGED, $id);
        } catch (Throwable $e) {
            $log(MessageLog::FAILED, null, $e->getMessage());
            throw $e instanceof WhatsAppException ? $e : new WhatsAppException($e->getMessage(), 0, $e);
        }
    }
}
