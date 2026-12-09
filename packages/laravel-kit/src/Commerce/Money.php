<?php

namespace Okjt\Kit\Commerce;

/**
 * Amounts are kept in cents. This writes them for people: "KSh 1,600",
 * "KSh 45.50". The prefix is okjt.commerce.currency_symbol.
 */
class Money
{
    public static function format(int|float|null $cents, bool $withCurrency = true): string
    {
        $cents = (int) round((float) $cents);
        $value = number_format($cents / 100, $cents % 100 === 0 ? 0 : 2);

        return $withCurrency ? config('okjt.commerce.currency_symbol', 'KSh').' '.$value : $value;
    }
}
