<?php

namespace Okjt\Kit\Tests\Feature;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Schema;
use InvalidArgumentException;
use Okjt\Kit\Commerce\Events\InvoiceIssued;
use Okjt\Kit\Commerce\Events\QuoteExpiring;
use Okjt\Kit\Commerce\Events\QuotePaid;
use Okjt\Kit\Commerce\Events\QuotePaymentFailed;
use Okjt\Kit\Commerce\Events\QuoteSent;
use Okjt\Kit\Commerce\Models\Invoice;
use Okjt\Kit\Commerce\Models\PricePreset;
use Okjt\Kit\Commerce\Models\Quote;
use Okjt\Kit\Commerce\Models\QuoteStatus;
use Okjt\Kit\Commerce\Money;
use Okjt\Kit\Commerce\Services\CommerceSettings;
use Okjt\Kit\Commerce\Services\QuoteBuilder;
use Okjt\Kit\Commerce\Services\QuotePayments;
use Okjt\Kit\Commerce\Services\QuoteSender;
use Okjt\Kit\Commerce\Services\Sequence;
use Okjt\Kit\Commerce\Tax\TaxClass;
use Okjt\Kit\Commerce\Tax\TaxEngine;
use Okjt\Kit\Http\Controllers\MpesaController;
use Okjt\Kit\Payments\Mpesa\FakeMpesaGateway;
use Okjt\Kit\Payments\Mpesa\MpesaException;
use Okjt\Kit\Payments\Mpesa\MpesaGateway;
use Okjt\Kit\Tests\Fixtures\Product;
use Okjt\Kit\Tests\TestCase;

/** Commerce: quotes, taxes, paying by M-Pesa and the invoice. Lifted from Wisdom Nursery with its tests. */
class CommerceTest extends TestCase
{
    private FakeMpesaGateway $fake;

    private Product $product;

    protected function defineEnvironment($app): void
    {
        parent::defineEnvironment($app);
        $app['config']->set('app.url', 'https://shop.test');
        $app['config']->set('okjt.commerce.enabled', true);
        $app['config']->set('okjt.switches', ['mpesa' => ['label' => 'M-Pesa', 'default' => true]]);
        $app['config']->set('okjt.mpesa.consumer_key', 'env-key');
        $app['config']->set('okjt.mpesa.consumer_secret', 'env-secret');
        $app['config']->set('okjt.mpesa.shortcode', '174379');
        $app['config']->set('okjt.mpesa.passkey', 'env-passkey');
    }

    protected function defineRoutes($router): void
    {
        $router->post('/api/mpesa/callback/{token}', [MpesaController::class, 'callback']);
        $router->get('/q/{token}', fn () => 'pay')->name('commerce.pay.show');
        $router->get('/q/{token}/quote.pdf', fn () => 'pdf')->name('commerce.pay.pdf');
    }

    protected function defineDatabaseMigrations(): void
    {
        parent::defineDatabaseMigrations();
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code')->nullable();
            $table->string('unit')->nullable();
            $table->unsignedBigInteger('price')->nullable();
            $table->string('tax_class')->nullable();
            $table->timestamps();
        });
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->app->instance(MpesaGateway::class, $this->fake = new FakeMpesaGateway);
        $this->product = Product::create(['name' => 'Seedling', 'code' => 'SD-1', 'unit' => 'each', 'price' => 6000]);
    }

    private function sentQuote(int $unitPrice = 5000, int $qty = 100): Quote
    {
        $quote = app(QuoteBuilder::class)->draft(['name' => 'Mary Wanjiku', 'phone' => '254712345678', 'email' => 'mary@example.com'], [['sellable' => $this->product, 'quantity' => $qty]]);
        $quote->lines()->update(['unit_price' => $unitPrice]);

        return app(QuoteSender::class)->send($quote->refresh());
    }

    private function answer(int $resultCode, ?int $amount = null, string $receipt = 'TKA1B2C3D4')
    {
        $path = parse_url($this->fake->pushes[array_key_last($this->fake->pushes)]['callback_url'], PHP_URL_PATH);

        return $this->postJson($path, $this->fake->callbackBody($resultCode, $amount, $receipt));
    }

    // Building

    public function test_a_draft_takes_starting_prices_from_the_presets_for_the_quantity(): void
    {
        PricePreset::create(['sellable_type' => $this->product->getMorphClass(), 'sellable_id' => $this->product->id, 'label' => '1,000 or more', 'unit' => 'each', 'min_price' => 4500, 'max_price' => 6000, 'min_qty' => 1000]);
        $source = Product::create(['name' => 'The request']);

        $quote = app(QuoteBuilder::class)->draft(['name' => 'Mary'], [['sellable' => $this->product, 'quantity' => 2000], ['sellable' => $this->product->fresh(), 'quantity' => 10], ['description' => 'Delivery', 'quantity' => 1]], $source);

        $this->assertSame('Q-'.now()->year.'-0001', $quote->number);
        $this->assertSame(QuoteStatus::Draft, $quote->status);
        $this->assertSame([4500, 6000, 0], $quote->lines->pluck('unit_price')->all());
        $this->assertSame(TaxClass::Standard, $quote->lines[0]->tax_class);
        $this->assertSame(2000 * 4500 + 10 * 6000, $quote->total);
        $this->assertTrue($quote->source->is($source));
        $this->assertSame('1,000 or more: KSh 45 to 60 each', PricePreset::sole()->summary());
    }

    public function test_numbers_run_per_kind_and_year_in_the_project_format(): void
    {
        config()->set('okjt.commerce.numbers.quote', 'WQ-{Y}-{n}');
        $this->assertSame(['WQ-2026-0001', 'WQ-2026-0002', 'INV-2026-0001', 'WQ-2027-0001'], [Sequence::next('quote', 2026), Sequence::next('quote', 2026), Sequence::next('invoice', 2026), Sequence::next('quote', 2027)]);
        $this->assertSame(['KSh 1,600', 'KSh 45.50', '1,600'], [Money::format(160000), Money::format(4550), Money::format(160000, false)]);
    }

    // Tax

    public function test_vat_is_added_only_when_asked_and_the_business_is_vat_registered(): void
    {
        $lines = [['quantity' => 2, 'unit_price' => 100_000, 'tax_class' => 'standard'], ['quantity' => 10, 'unit_price' => 5000, 'tax_class' => 'zero'], ['quantity' => 1, 'unit_price' => 1000, 'tax_class' => 'exempt']];
        $this->assertSame(0, app(TaxEngine::class)->totals($lines, true)['tax_total']);

        config()->set('okjt.commerce.values.vat_registered', '1');
        $with = app(TaxEngine::class)->totals($lines, true);
        $this->assertSame([251_000, 32_000, 283_000], [$with['subtotal'], $with['tax_total'], $with['total']]);
        $this->assertSame(['VAT 16%', 'VAT 0%', 'VAT exempt'], array_column($with['breakdown'], 'label'));
        $this->assertSame(0, app(TaxEngine::class)->totals($lines, false)['tax_total']);
    }

    public function test_a_project_reads_its_own_settings(): void
    {
        $settings = new class extends CommerceSettings
        {
            public function value(string $key, ?string $default = null): ?string
            {
                return ['vat_registered' => '1', 'default_tax_class' => 'zero'][$key] ?? $default;
            }
        };
        config()->set('okjt.commerce.settings', $settings::class);
        $this->app->instance($settings::class, $settings);

        $this->assertTrue(app(TaxEngine::class)->canCharge());
        $this->assertSame(TaxClass::Zero, app(TaxEngine::class)->defaultClass());
    }

    // Sending

    public function test_sending_fixes_the_validity_and_announces_it(): void
    {
        Event::fake([QuoteSent::class]);
        $quote = $this->sentQuote();

        $this->assertSame(QuoteStatus::Sent, $quote->status);
        $this->assertSame(now()->addDays(7)->toDateString(), $quote->valid_until->toDateString());
        $this->assertSame(5000, $quote->payableAmount());
        $this->assertStringEndsWith("/q/{$quote->pay_token}", $quote->payUrl());
        Event::assertDispatched(QuoteSent::class);
    }

    public function test_an_unpriced_quote_or_one_with_no_way_to_reach_the_customer_is_not_sent(): void
    {
        $unpriced = app(QuoteBuilder::class)->draft(['name' => 'X', 'phone' => '254712345678'], [['description' => 'Something', 'quantity' => 1]]);
        $this->assertSendRefused($unpriced, 'Add at least one priced line');

        $unreachable = app(QuoteBuilder::class)->draft(['name' => 'X'], [['sellable' => $this->product, 'quantity' => 1]]);
        $this->assertSendRefused($unreachable, "customer's email or phone");
    }

    // Paying

    public function test_a_paid_prompt_marks_the_quote_paid_and_issues_the_invoice_once(): void
    {
        Event::fake([QuotePaid::class, InvoiceIssued::class]);
        $quote = $this->sentQuote();

        app(QuotePayments::class)->start($quote, '0712 345 678');
        $this->assertSame([5000, '254712345678', 'Quote '.$quote->number], [$this->fake->pushes[0]['amount'], $this->fake->pushes[0]['phone'], $this->fake->pushes[0]['description']]);

        $this->answer(0, 5000)->assertOk()->assertJson(['ResultCode' => 0]);
        $this->answer(0, 5000)->assertOk();

        $invoice = Invoice::sole();
        $this->assertSame(QuoteStatus::Paid, $quote->fresh()->status);
        $this->assertSame(['INV-'.now()->year.'-0001', 500_000, 'TKA1B2C3D4', 'mpesa', 'not_required'], [$invoice->number, $invoice->amount_paid, $invoice->payment_reference, $invoice->payment_method, $invoice->etims_status]);
        $this->assertCount(1, $invoice->lines);
        Event::assertDispatchedTimes(QuotePaid::class, 1);
        Event::assertDispatchedTimes(InvoiceIssued::class, 1);
    }

    public function test_a_failed_prompt_says_why_and_the_customer_can_try_again(): void
    {
        Event::fake([QuotePaymentFailed::class]);
        $quote = $this->sentQuote();
        app(QuotePayments::class)->start($quote, '0712345678');

        $this->answer(1032);

        $this->assertSame([QuoteStatus::Sent, 'The payment was cancelled on the phone.'], [$quote->fresh()->status, $quote->fresh()->last_payment_error]);
        $this->assertSame(0, Invoice::count());
        Event::assertDispatched(QuotePaymentFailed::class, fn ($e) => $e->reason === 'The payment was cancelled on the phone.');

        $this->travel(121)->seconds();
        app(QuotePayments::class)->start($quote->fresh(), '0712345678');
        $this->assertCount(2, $this->fake->pushes);
        $this->assertNull($quote->fresh()->last_payment_error);
    }

    public function test_a_wrong_amount_is_never_taken_as_paid(): void
    {
        $quote = $this->sentQuote();
        app(QuotePayments::class)->start($quote, '0712345678');

        $this->answer(0, 50);

        $this->assertSame(QuoteStatus::Sent, $quote->fresh()->status);
        $this->assertSame('The amount paid did not match the quote. Please contact us.', $quote->fresh()->last_payment_error);
        $this->assertSame(0, Invoice::count());
    }

    public function test_an_expired_draft_or_paid_quote_cannot_be_paid(): void
    {
        $expired = $this->sentQuote();
        $expired->update(['valid_until' => now()->subDays(2)]);
        $this->assertPayRefused($expired, 410, 'expired');

        $draft = app(QuoteBuilder::class)->draft(['name' => 'X'], [['sellable' => $this->product, 'quantity' => 1]]);
        $this->assertPayRefused($draft, 410, "can't be paid online");

        $paid = $this->sentQuote();
        app(QuotePayments::class)->markPaid($paid, 5000, 'mpesa_manual', 'SKL4H7ABCD');
        $this->assertPayRefused($paid->fresh(), 409, 'already paid');
        $this->assertSame([], $this->fake->pushes);
    }

    public function test_staff_can_record_a_payment_by_hand_and_a_second_payment_is_flagged(): void
    {
        $quote = $this->sentQuote();
        app(QuotePayments::class)->markPaid($quote, 5000, 'mpesa_manual', 'SKL4H7ABCD');
        $this->assertSame('mpesa_manual', Invoice::sole()->payment_method);

        app(QuotePayments::class)->markPaid($quote, 5000, 'mpesa', 'TKSECOND12', 99);
        $this->assertSame(1, Invoice::count());
        $this->assertStringContainsString('Second payment received (TKSECOND12, KES 5000)', $quote->fresh()->internal_notes);
    }

    public function test_prompts_for_anything_else_are_left_alone(): void
    {
        Event::fake([QuotePaid::class]);
        app(\Okjt\Kit\Payments\Mpesa\Mpesa::class)->start('0712345678', 500);
        $this->answer(0, 500)->assertOk();
        Event::assertNotDispatched(QuotePaid::class);
    }

    public function test_a_duplicate_is_a_new_draft_with_the_same_lines(): void
    {
        $quote = $this->sentQuote();
        $copy = app(QuoteBuilder::class)->duplicate($quote);

        $this->assertNotSame($quote->number, $copy->number);
        $this->assertNotSame($quote->pay_token, $copy->pay_token);
        $this->assertSame([QuoteStatus::Draft, null, $quote->total], [$copy->status, $copy->sent_at, $copy->total]);
    }

    // Housekeeping

    public function test_customers_are_reminded_before_expiry_and_overdue_quotes_expire(): void
    {
        Event::fake([QuoteExpiring::class]);
        $soon = $this->sentQuote();
        $soon->update(['sent_at' => now()->subDays(6), 'valid_until' => now()->addDay()]);
        $old = $this->sentQuote();
        $old->update(['valid_until' => now()->subDay()]);

        $this->artisan('okjt:commerce-quotes')->assertSuccessful();
        $this->artisan('okjt:commerce-quotes')->assertSuccessful();

        $this->assertNotNull($soon->fresh()->reminded_at);
        $this->assertSame(QuoteStatus::Expired, $old->fresh()->status);
        Event::assertDispatchedTimes(QuoteExpiring::class, 1);
    }

    public function test_the_daily_run_is_scheduled_only_when_the_project_asks(): void
    {
        $this->assertFalse($this->scheduled());
        config()->set('okjt.commerce.housekeeping', true);
        $this->assertTrue($this->scheduled());
    }

    private function scheduled(): bool
    {
        $this->app->forgetInstance(Schedule::class);

        return collect($this->app->make(Schedule::class)->events())->contains(fn ($e) => str_contains((string) $e->command, 'okjt:commerce-quotes'));
    }

    private function assertSendRefused(Quote $quote, string $message): void
    {
        try {
            app(QuoteSender::class)->send($quote);
            $this->fail('The quote was sent.');
        } catch (InvalidArgumentException $e) {
            $this->assertStringContainsString($message, $e->getMessage());
        }
    }

    private function assertPayRefused(Quote $quote, int $status, string $message): void
    {
        try {
            app(QuotePayments::class)->start($quote, '0712345678');
            $this->fail('A prompt was sent.');
        } catch (MpesaException $e) {
            $this->assertSame($status, $e->status);
            $this->assertStringContainsString($message, $e->getMessage());
        }
    }
}
