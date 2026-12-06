<?php

namespace App\Security;

use App\Entity\ApiToken;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Creates and revokes the random bearer tokens used by the client.
 */
final class TokenIssuer
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        #[Autowire(env: 'API_TOKEN_TTL')]
        private readonly string $ttl = 'PT12H',
    ) {
    }

    public function issue(User $user): string
    {
        $plain = bin2hex(random_bytes(32));
        $expiresAt = (new \DateTimeImmutable())->add(new \DateInterval($this->ttl));
        $this->em->persist(new ApiToken($user, $plain, $expiresAt));

        // Housekeeping: drop this user's expired tokens.
        $this->em->createQuery('DELETE FROM App\Entity\ApiToken t WHERE t.user = :user AND t.expiresAt < :now')
            ->setParameter('user', $user)
            ->setParameter('now', new \DateTimeImmutable())
            ->execute();
        $this->em->flush();

        return $plain;
    }

    public function revoke(string $plain): void
    {
        $this->em->createQuery('DELETE FROM App\Entity\ApiToken t WHERE t.tokenHash = :hash')
            ->setParameter('hash', ApiToken::hash($plain))
            ->execute();
    }
}
