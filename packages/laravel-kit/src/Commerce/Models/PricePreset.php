<?php

namespace Okjt\Kit\Commerce\Models;

use Illuminate\Database\Eloquent\Model;
use Okjt\Kit\Commerce\Money;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/** A ready price for a sellable: fixed (min only) or a range (min to max), optionally from a quantity. */
class PricePreset extends Model
{
    protected $table = 'okjt_commerce_price_presets';

    protected $guarded = ['id'];

    protected $casts = ['min_price' => 'integer', 'max_price' => 'integer', 'min_qty' => 'integer'];

    public function sellable(): MorphTo
    {
        return $this->morphTo();
    }

    public function isRange(): bool
    {
        return $this->max_price !== null && $this->max_price > $this->min_price;
    }

    /** "1,000 or more: KSh 45 to 60 each" */
    public function summary(): string
    {
        $price = Money::format($this->min_price).($this->isRange() ? ' to '.Money::format($this->max_price, false) : '');

        return trim($this->label.': '.$price.($this->unit ? ' '.$this->unit : ''));
    }
}
