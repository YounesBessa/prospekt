<?php

namespace App\Tests\Functional;

use App\Service\DemoSeeder;

final class CrmTest extends ApiTestCase
{
    public function testCustomersOnlySeeTheirOwnData(): void
    {
        $token = $this->login(DemoSeeder::CUSTOMER_EMAIL);

        $this->request('GET', '/api/users', null, $token);
        self::assertSame(403, $this->statusCode());

        $invoices = $this->request('GET', '/api/invoices', null, $token);
        self::assertSame(200, $this->statusCode());
        self::assertNotEmpty($invoices);
        foreach ($invoices as $invoice) {
            self::assertSame('Boulangerie Martin', $invoice['customer']['company']);
        }

        $notes = $this->request('GET', '/api/notes', null, $token);
        foreach ($notes as $note) {
            self::assertSame('Boulangerie Martin', $note['target']['company']);
        }

        // A quote of another customer is invisible.
        $salesToken = $this->login();
        $all = $this->request('GET', '/api/quotes', null, $salesToken);
        $other = array_values(array_filter($all, static fn ($q) => 'Boulangerie Martin' !== $q['customer']['company']))[0];
        $this->request('GET', '/api/quotes/'.$other['id'], null, $token);
        self::assertSame(404, $this->statusCode());
    }

    public function testQuoteLifecycleFromCreationToPayment(): void
    {
        $token = $this->login();
        $prospect = $this->request('GET', '/api/users?type=prospect&limit=1', null, $token)[0];

        $quote = $this->request('POST', '/api/quotes', [
            'customerId' => $prospect['id'],
            'items' => [
                ['name' => 'Website', 'quantity' => 1, 'unitPriceCents' => 150000, 'vatRate' => 20],
                ['name' => 'Copywriting', 'quantity' => 3, 'unitPriceCents' => 3333, 'vatRate' => 5.5],
            ],
        ], $token);
        self::assertSame(201, $this->statusCode(), json_encode($quote));
        self::assertMatchesRegularExpression('/^Q-\d{4}-\d{3}$/', $quote['number']);
        self::assertSame('draft', $quote['status']);
        self::assertSame(159999, $quote['subtotalCents']);
        self::assertSame(30000 + 550, $quote['vatCents']);
        self::assertSame(159999 + 30550, $quote['totalCents']);

        // draft -> accepted is not allowed, draft -> sent is.
        $this->request('PATCH', '/api/quotes/'.$quote['id'], ['status' => 'accepted'], $token);
        self::assertSame(409, $this->statusCode());
        $this->request('PATCH', '/api/quotes/'.$quote['id'], ['status' => 'sent'], $token);
        self::assertSame(200, $this->statusCode());

        $invoice = $this->request('POST', '/api/quotes/'.$quote['id'].'/invoice', null, $token);
        self::assertSame(201, $this->statusCode());
        self::assertSame($quote['totalCents'], $invoice['totalCents']);
        self::assertSame('pending', $invoice['status']);

        $this->request('POST', '/api/quotes/'.$quote['id'].'/invoice', null, $token);
        self::assertSame(409, $this->statusCode());

        $paid = $this->request('PATCH', '/api/invoices/'.$invoice['id'], [
            'status' => 'paid',
            'paymentLink' => 'https://pay.example.com/abc',
        ], $token);
        self::assertSame('paid', $paid['status']);
        self::assertNotNull($paid['paidAt']);
        self::assertSame('https://pay.example.com/abc', $paid['paymentLink']);

        // The prospect became a customer and the history tells the story.
        $contact = $this->request('GET', '/api/users/'.$prospect['id'], null, $token);
        self::assertSame('customer', $contact['type']);
        $types = array_column($this->request('GET', '/api/notes?user='.$prospect['id'], null, $token), 'type');
        self::assertContains('Quote created', $types);
        self::assertContains('Invoice issued', $types);
        self::assertContains('Payment received', $types);
    }

    public function testInvalidInputReturnsFieldErrors(): void
    {
        $token = $this->login();
        $data = $this->request('POST', '/api/quotes', [
            'customerId' => 999999,
            'items' => [['name' => '', 'quantity' => 0, 'unitPriceCents' => 100, 'vatRate' => 20]],
        ], $token);

        self::assertSame(422, $this->statusCode());
        self::assertArrayHasKey('customerId', $data['fields']);
        self::assertArrayHasKey('items.0.name', $data['fields']);
        self::assertArrayHasKey('items.0.quantity', $data['fields']);

        $this->request('PATCH', '/api/invoices/1', ['paymentLink' => 'javascript:alert(1)'], $token);
        self::assertSame(422, $this->statusCode());
    }

    public function testAddingACustomerDoesNotSendEmailsInDemoMode(): void
    {
        $token = $this->login();
        $data = $this->request('POST', '/api/users', [
            'type' => 'customer',
            'kind' => 'individual',
            'name' => 'Paul Durand',
            'email' => 'paul@example.com',
            'password' => 'welcome-paul',
        ], $token);

        self::assertSame(201, $this->statusCode(), json_encode($data));
        self::assertSame('disabled', $data['email']);
        self::assertEmailCount(0);
    }

    public function testDashboardSummarisesTheActivity(): void
    {
        $data = $this->request('GET', '/api/dashboard', null, $this->login());

        self::assertSame(200, $this->statusCode());
        self::assertSame(6, $data['stats']['prospects']);
        self::assertSame(7, $data['stats']['customers']);
        self::assertGreaterThan(0, $data['stats']['invoicesPendingCents']);
        self::assertCount(6, $data['quotes']);
        self::assertCount(5, $data['users']);
        self::assertNotEmpty($data['notes']);
    }
}
