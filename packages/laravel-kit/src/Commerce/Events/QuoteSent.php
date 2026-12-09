<?php

namespace Okjt\Kit\Commerce\Events;

use Okjt\Kit\Commerce\Models\Quote;
use Illuminate\Foundation\Events\Dispatchable;

class QuoteSent
{
    use Dispatchable;

    public function __construct(public Quote $quote) {}
}
