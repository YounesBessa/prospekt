<?php

namespace App\Repository;

use App\Entity\Quote;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Quote>
 */
class QuoteRepository extends ServiceEntityRepository
{
    use NumberingTrait;

    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Quote::class);
    }

    /** @return Quote[] */
    public function findVisibleTo(User $user, ?int $limit = null): array
    {
        return $this->findVisible($user, $limit);
    }

    public function nextNumber(\DateTimeInterface $date): string
    {
        return $this->nextNumberFor('Q', $date);
    }
}
