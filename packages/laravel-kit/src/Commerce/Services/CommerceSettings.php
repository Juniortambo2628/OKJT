<?php

namespace Okjt\Kit\Commerce\Services;

/**
 * The business's own commerce settings. Reads config('okjt.commerce.values.*');
 * a project names a subclass that reads its own settings store in
 * okjt.commerce.settings.
 */
class CommerceSettings
{
    public function value(string $key, ?string $default = null): ?string
    {
        $value = config("okjt.commerce.values.{$key}");

        return $value === null ? $default : (string) $value;
    }

    public function vatRegistered(): bool
    {
        return in_array($this->value('vat_registered'), ['1', 'true'], true);
    }

    public function kraPin(): ?string
    {
        return $this->value('kra_pin') ?: null;
    }

    public function quoteValidDays(): int
    {
        return max(1, (int) ($this->value('quote_valid_days') ?: config('okjt.commerce.quote_valid_days', 7)));
    }

    public function quoteTerms(): ?string
    {
        return $this->value('quote_terms') ?: null;
    }

    public function businessName(): string
    {
        return $this->value('business_name') ?: (string) config('app.name');
    }
}
