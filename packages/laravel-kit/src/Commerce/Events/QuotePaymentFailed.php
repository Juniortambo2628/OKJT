<?php

namespace Okjt\Kit\Commerce\Events;

use Okjt\Kit\Commerce\Models\Quote;
use Illuminate\Foundation\Events\Dispatchable;
use Okjt\Kit\Payments\Mpesa\MpesaPayment;

class QuotePaymentFailed
{
    use Dispatchable;

    public function __construct(public Quote $quote, public MpesaPayment $payment, public string $reason) {}
}
