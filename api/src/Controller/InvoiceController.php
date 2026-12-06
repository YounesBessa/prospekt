<?php

namespace App\Controller;

use App\Entity\Invoice;
use App\Entity\User;
use App\Entity\UserLog;
use App\Repository\InvoiceRepository;
use App\Service\JsonInput;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/invoices')]
final class InvoiceController extends AbstractController
{
    public function __construct(
        private readonly InvoiceRepository $invoices,
        private readonly EntityManagerInterface $em,
    ) {
    }

    #[Route('', methods: ['GET'])]
    public function list(Request $request, #[CurrentUser] User $me): JsonResponse
    {
        $limit = $request->query->getInt('limit') ?: null;

        return $this->json(array_map(
            static fn (Invoice $i) => $i->toArray(),
            $this->invoices->findVisibleTo($me, $limit ? min($limit, 200) : null),
        ));
    }

    #[Route('/{id<\d+>}', methods: ['GET'])]
    public function show(int $id, #[CurrentUser] User $me): JsonResponse
    {
        $invoice = $this->invoices->find($id);
        if (null === $invoice || (!$me->isSales() && $invoice->getCustomer() !== $me)) {
            throw $this->createNotFoundException('Invoice not found.');
        }

        return $this->json($invoice->toArray(true));
    }

    /** {"status": "pending|paid|canceled", "dueAt": "2026-12-31", "paymentLink": "https://..."} (all optional). */
    #[Route('/{id<\d+>}', methods: ['PATCH'])]
    #[IsGranted('ROLE_SALES')]
    public function update(int $id, Request $request, #[CurrentUser] User $me): JsonResponse
    {
        $invoice = $this->invoices->find($id) ?? throw $this->createNotFoundException('Invoice not found.');
        $in = JsonInput::fromRequest($request);
        $status = $in->has('status') ? $in->choice('status', Invoice::STATUSES) : $invoice->getStatus();
        $dueAt = $in->date('dueAt');
        $link = $in->url('paymentLink');
        $in->validate();

        $previous = $invoice->getStatus();
        $invoice->setStatus($status);
        if ($in->has('dueAt')) {
            $invoice->setDueAt($dueAt);
        }
        if ($in->has('paymentLink')) {
            $invoice->setPaymentLink($link);
        }
        if ($previous !== $status) {
            $event = match ($status) {
                'paid' => 'Payment received',
                'canceled' => 'Invoice canceled',
                default => 'Invoice reopened',
            };
            $this->em->persist(new UserLog($invoice->getCustomer(), $event, $invoice->getNumber(), $me));
        }
        $this->em->flush();

        return $this->json($invoice->toArray(true));
    }
}
