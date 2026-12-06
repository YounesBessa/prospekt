<?php

namespace App\Repository;

use App\Entity\User;
use Doctrine\ORM\Tools\Pagination\Paginator;

/**
 * Helpers shared by the quote and invoice repositories.
 */
trait NumberingTrait
{
    /** Next human readable number for the year, e.g. "Q-2026-007". */
    private function nextNumberFor(string $prefix, \DateTimeInterface $date): string
    {
        $base = \sprintf('%s-%s-', $prefix, $date->format('Y'));
        $last = $this->createQueryBuilder('d')
            ->select('d.number')
            ->where('d.number LIKE :base')
            ->setParameter('base', $base.'%')
            ->orderBy('d.number', 'DESC')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
        $next = $last ? ((int) substr($last['number'], \strlen($base))) + 1 : 1;

        return $base.str_pad((string) $next, 3, '0', \STR_PAD_LEFT);
    }

    /**
     * Documents visible to a user: all of them for sales, their own for customers.
     * Newest first, with customer and lines fetch-joined.
     */
    private function findVisible(User $user, ?int $limit): array
    {
        $qb = $this->createQueryBuilder('d')
            ->addSelect('c', 'i')
            ->join('d.customer', 'c')
            ->leftJoin('d.items', 'i')
            ->orderBy('d.createdAt', 'DESC')
            ->addOrderBy('d.id', 'DESC');
        if (!$user->isSales()) {
            $qb->where('d.customer = :user')->setParameter('user', $user);
        }
        if (null === $limit) {
            return $qb->getQuery()->getResult();
        }
        $qb->setMaxResults($limit);

        // The paginator keeps fetch-joined collections complete when limiting.
        return iterator_to_array(new Paginator($qb->getQuery(), true), false);
    }
}
