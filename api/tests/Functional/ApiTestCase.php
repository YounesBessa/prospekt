<?php

namespace App\Tests\Functional;

use App\Service\DemoSeeder;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/**
 * Boots the API on a fresh SQLite database loaded with the demo data set.
 */
abstract class ApiTestCase extends WebTestCase
{
    protected KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        $container = static::getContainer();
        $em = $container->get(EntityManagerInterface::class);
        $tool = new SchemaTool($em);
        $metadata = $em->getMetadataFactory()->getAllMetadata();
        $tool->dropSchema($metadata);
        $tool->createSchema($metadata);
        $container->get(DemoSeeder::class)->seed();
        // Rate limiter state lives in the filesystem cache: start every test from scratch.
        $container->get('cache.rate_limiter')->clear();
    }

    protected function request(string $method, string $uri, ?array $body = null, ?string $token = null): array
    {
        $server = ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json'];
        if (null !== $token) {
            $server['HTTP_AUTHORIZATION'] = 'Bearer '.$token;
        }
        $this->client->request($method, $uri, [], [], $server, null === $body ? null : json_encode($body));
        $content = (string) $this->client->getResponse()->getContent();

        return '' === $content ? [] : (json_decode($content, true) ?? []);
    }

    protected function statusCode(): int
    {
        return $this->client->getResponse()->getStatusCode();
    }

    protected function login(string $email = DemoSeeder::SALES_EMAIL, string $password = DemoSeeder::DEMO_PASSWORD): string
    {
        $data = $this->request('POST', '/api/login', ['email' => $email, 'password' => $password]);
        self::assertSame(200, $this->statusCode(), json_encode($data));

        return $data['token'];
    }
}
