<?php

namespace Okjt\Kit\Commerce\Events;

use Okjt\Kit\Commerce\Models\Invoice;
use Illuminate\Foundation\Events\Dispatchable;

class InvoiceIssued
{
    use Dispatchable;

    public function __construct(public Invoice $invoice) {}
}
