<?php

namespace App\Tests\Functional;

use App\Service\DemoSeeder;

final class AuthTest extends ApiTestCase
{
    public function testHealthIsPublicAndReportsDemoMode(): void
    {
        $data = $this->request('GET', '/api/health');

        self::assertSame(200, $this->statusCode());
        self::assertSame(['status' => 'ok', 'demo' => true], $data);
    }

    public function testLoginReturnsATokenThatAuthenticatesRequests(): void
    {
        $token = $this->login();
        self::assertMatchesRegularExpression('/^[a-f0-9]{64}$/', $token);

        $me = $this->request('GET', '/api/me', null, $token);
        self::assertSame(200, $this->statusCode());
        self::assertSame(DemoSeeder::SALES_EMAIL, $me['email']);
        self::assertSame('sales', $me['type']);
        self::assertArrayNotHasKey('password', $me);
    }

    public function testWrongPasswordAndMissingTokenAreRejected(): void
    {
        $data = $this->request('POST', '/api/login', ['email' => DemoSeeder::SALES_EMAIL, 'password' => 'nope']);
        self::assertSame(401, $this->statusCode());
        self::assertSame('Invalid e-mail or password.', $data['error']);

        $this->request('GET', '/api/dashboard');
        self::assertSame(401, $this->statusCode());

        $this->request('GET', '/api/dashboard', null, str_repeat('a', 64));
        self::assertSame(401, $this->statusCode());
    }

    public function testLogoutRevokesTheToken(): void
    {
        $token = $this->login();
        $this->request('POST', '/api/logout', null, $token);
        self::assertSame(204, $this->statusCode());

        $this->request('GET', '/api/me', null, $token);
        self::assertSame(401, $this->statusCode());
    }

    public function testLoginIsRateLimited(): void
    {
        $email = 'someone-'.bin2hex(random_bytes(4)).'@example.com';
        for ($i = 0; $i < 5; ++$i) {
            $this->request('POST', '/api/login', ['email' => $email, 'password' => 'wrong']);
            self::assertSame(401, $this->statusCode());
        }

        $data = $this->request('POST', '/api/login', ['email' => $email, 'password' => 'wrong']);
        self::assertSame(429, $this->statusCode());
        self::assertStringContainsString('Too many login attempts', $data['error']);
    }

    public function testSignUpCreatesACustomerAccount(): void
    {
        $payload = [
            'kind' => 'company',
            'name' => 'Jeanne Robin',
            'company' => 'Robin Menuiserie',
            'siret' => '123 456 789 00012',
            'vatNumber' => 'FR 12 123456789',
            'email' => 'jeanne@robin.example',
            'tel' => '+33 6 00 00 00 00',
            'password' => 'a-good-password',
        ];
        $user = $this->request('POST', '/api/register', $payload);
        self::assertSame(201, $this->statusCode());
        self::assertSame('customer', $user['type']);
        self::assertSame('12345678900012', $user['siret']);
        self::assertSame('FR12123456789', $user['vatNumber']);

        $this->login('jeanne@robin.example', 'a-good-password');

        $errors = $this->request('POST', '/api/register', ['email' => 'jeanne@robin.example', 'password' => 'short']);
        self::assertSame(422, $this->statusCode());
        self::assertArrayHasKey('name', $errors['fields']);
        self::assertSame('An account already exists with this e-mail.', $errors['fields']['email']);
        self::assertSame('At least 8 characters.', $errors['fields']['password']);
    }
}
