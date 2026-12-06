<?php

namespace App\Controller;

use App\Entity\Invoice;
use App\Entity\Quote;
use App\Entity\User;
use App\Entity\UserLog;
use App\Repository\InvoiceRepository;
use App\Repository\QuoteRepository;
use App\Repository\UserLogRepository;
use App\Repository\UserRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

/**
 * Everything the dashboard needs in one call, scoped to the signed-in user.
 */
final class DashboardController extends AbstractController
{
    #[Route('/api/dashboard', methods: ['GET'])]
    public function __invoke(
        #[CurrentUser] User $me,
        UserRepository $users,
        QuoteRepository $quotes,
        InvoiceRepository $invoices,
        UserLogRepository $logs,
    ): JsonResponse {
        $allQuotes = $quotes->findVisibleTo($me);
        $allInvoices = $invoices->findVisibleTo($me);

        $sum = static fn (array $docs, callable $filter) => array_sum(array_map(
            static fn ($d) => $d->getTotalCents(),
            array_filter($docs, $filter),
        ));

        return $this->json([
            'stats' => [
                'prospects' => $me->isSales() ? $users->countByType(User::TYPE_PROSPECT) : 0,
                'customers' => $me->isSales() ? $users->countByType(User::TYPE_CUSTOMER) : 0,
                'quotesOpenCents' => $sum($allQuotes, static fn (Quote $q) => \in_array($q->getStatus(), ['draft', 'sent'], true)),
                'invoicesPendingCents' => $sum($allInvoices, static fn (Invoice $i) => 'pending' === $i->getStatus()),
                'invoicesPaidCents' => $sum($allInvoices, static fn (Invoice $i) => 'paid' === $i->getStatus()),
            ],
            'quotes' => array_map(static fn (Quote $q) => $q->toArray(), \array_slice($allQuotes, 0, 6)),
            'invoices' => array_map(static fn (Invoice $i) => $i->toArray(), \array_slice($allInvoices, 0, 6)),
            'users' => $me->isSales()
                ? array_map(static fn (User $u) => $u->toArray(), $users->findByTypes([User::TYPE_CUSTOMER, User::TYPE_PROSPECT], 5))
                : [],
            'notes' => array_map(static fn (UserLog $l) => $l->toArray(), $logs->findVisibleTo($me, null, 14)),
        ]);
    }
}
