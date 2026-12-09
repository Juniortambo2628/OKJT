<?php

namespace Okjt\Kit\Commerce\Services;

use Okjt\Kit\Commerce\Models\Invoice;
use Okjt\Kit\Commerce\Models\Quote;
use Barryvdh\DomPDF\Facade\Pdf;
use chillerlan\QRCode\Output\QROutputInterface;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;

/**
 * Quote and invoice PDFs, from the project's own views
 * (okjt.commerce.views.*). Needs barryvdh/laravel-dompdf, and
 * chillerlan/php-qrcode for the pay-link QR code; the kit doesn't require
 * either, so a project that never makes PDFs doesn't install them.
 */
class Documents
{
    public function __construct(private CommerceSettings $settings) {}

    public function quotePdf(Quote $quote): string
    {
        self::needsPdf();
        $quote->loadMissing('lines');

        return Pdf::loadView(config('okjt.commerce.views.quote_pdf', 'pdf.commerce.quote'), [
            'quote' => $quote,
            'settings' => $this->settings,
            'qr' => $quote->isPayable() ? self::qr($quote->payUrl()) : null,
        ])->setPaper('a4')->output();
    }

    public function invoicePdf(Invoice $invoice): string
    {
        self::needsPdf();
        return Pdf::loadView(config('okjt.commerce.views.invoice_pdf', 'pdf.commerce.invoice'), [
            'invoice' => $invoice,
            'settings' => $this->settings,
            'qr' => $invoice->etims_qr ? self::qr($invoice->etims_qr) : null,
        ])->setPaper('a4')->output();
    }

    private static function needsPdf(): void
    {
        if (! class_exists(Pdf::class)) {
            throw new \RuntimeException('Quote and invoice PDFs need barryvdh/laravel-dompdf: composer require barryvdh/laravel-dompdf');
        }
    }

    /** A base64 PNG data URI, or null without chillerlan/php-qrcode. */
    public static function qr(string $data): ?string
    {
        if (! class_exists(QRCode::class)) {
            return null;
        }

        return (new QRCode(new QROptions([
            'outputType' => QROutputInterface::GDIMAGE_PNG,
            'scale' => 6,
            'outputBase64' => true,
            'quietzoneSize' => 1,
        ])))->render($data);
    }
}
