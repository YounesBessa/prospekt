<?php

namespace App\Repository;

use App\Entity\User;
use App\Entity\UserLog;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<UserLog>
 */
class UserLogRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, UserLog::class);
    }

    /**
     * History visible to a user (everything for sales, entries about themselves for
     * customers), newest first, optionally filtered on one contact.
     *
     * @return UserLog[]
     */
    public function findVisibleTo(User $user, ?int $targetId = null, int $limit = 100): array
    {
        $qb = $this->createQueryBuilder('l')
            ->addSelect('t', 'a')
            ->join('l.target', 't')
            ->leftJoin('l.author', 'a')
            ->orderBy('l.createdAt', 'DESC')
            ->addOrderBy('l.id', 'DESC')
            ->setMaxResults($limit);
        if (!$user->isSales()) {
            $qb->where('l.target = :me')->setParameter('me', $user);
        } elseif (null !== $targetId) {
            $qb->where('t.id = :target')->setParameter('target', $targetId);
        }

        return $qb->getQuery()->getResult();
    }
}
