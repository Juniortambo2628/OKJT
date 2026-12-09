<?php

namespace Okjt\Kit\Tests\Fixtures;

use Illuminate\Database\Eloquent\Model;
use Okjt\Kit\Commerce\Contracts\HasPricePresets;
use Okjt\Kit\Commerce\Contracts\Sellable;
use Okjt\Kit\Commerce\Tax\TaxClass;

/** Something a project sells, for the Commerce tests. */
class Product extends Model implements Sellable
{
    use HasPricePresets;

    protected $guarded = ['id'];

    public function sellableName(): string
    {
        return $this->name;
    }

    public function sellableCode(): ?string
    {
        return $this->code;
    }

    public function sellableUnit(): ?string
    {
        return $this->unit;
    }

    public function sellableUnitPrice(): ?int
    {
        return $this->price;
    }

    public function sellableTaxClass(): ?TaxClass
    {
        return $this->tax_class ? TaxClass::from($this->tax_class) : null;
    }
}
