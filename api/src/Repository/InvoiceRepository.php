<?php

namespace App\Repository;

use App\Entity\Invoice;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Invoice>
 */
class InvoiceRepository extends ServiceEntityRepository
{
    use NumberingTrait;

    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Invoice::class);
    }

    /** @return Invoice[] */
    public function findVisibleTo(User $user, ?int $limit = null): array
    {
        return $this->findVisible($user, $limit);
    }

    public function nextNumber(\DateTimeInterface $date): string
    {
        return $this->nextNumberFor('INV', $date);
    }
}
