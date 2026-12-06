<?php

namespace App\Controller;

use App\Entity\Invoice;
use App\Entity\Quote;
use App\Entity\QuoteItem;
use App\Entity\User;
use App\Entity\UserLog;
use App\Repository\InvoiceRepository;
use App\Repository\QuoteRepository;
use App\Repository\UserRepository;
use App\Service\JsonInput;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/quotes')]
final class QuoteController extends AbstractController
{
    public function __construct(
        private readonly QuoteRepository $quotes,
        private readonly EntityManagerInterface $em,
    ) {
    }

    #[Route('', methods: ['GET'])]
    public function list(Request $request, #[CurrentUser] User $me): JsonResponse
    {
        $limit = $request->query->getInt('limit') ?: null;

        return $this->json(array_map(
            static fn (Quote $q) => $q->toArray(),
            $this->quotes->findVisibleTo($me, $limit ? min($limit, 200) : null),
        ));
    }

    #[Route('/{id<\d+>}', methods: ['GET'])]
    public function show(int $id, #[CurrentUser] User $me): JsonResponse
    {
        return $this->json($this->find($id, $me)->toArray(true));
    }

    /** {"customerId": 3, "validUntil": "2026-12-31", "items": [{"name", "description", "quantity", "unitPriceCents", "vatRate"}]} */
    #[Route('', methods: ['POST'])]
    #[IsGranted('ROLE_SALES')]
    public function create(Request $request, UserRepository $users, #[CurrentUser] User $me): JsonResponse
    {
        $in = JsonInput::fromRequest($request);
        $customer = null;
        $customerId = $in->int('customerId', 1, \PHP_INT_MAX);
        if (null !== $customerId) {
            $customer = $users->find($customerId);
            if (null === $customer || $customer->isSales()) {
                $in->fail('customerId', 'Choose a customer or a prospect.');
            }
        }
        $validUntil = $in->date('validUntil');

        $items = [];
        foreach ($in->list('items', 50) as $i => $row) {
            $line = JsonInput::fromArray($row);
            $item = (new QuoteItem())
                ->setName((string) $line->string('name', true, 255, 'Item name'))
                ->setDescription($line->string('description', false, 2000))
                ->setQuantity((int) $line->int('quantity', 1, 100000))
                ->setUnitPriceCents((int) $line->int('unitPriceCents', 0, 100_000_000))
                ->setVatRate((float) $line->float('vatRate', 0, 100));
            foreach ($line->errors() as $field => $message) {
                $in->fail("items.$i.$field", $message);
            }
            $items[] = $item;
        }
        $in->validate();

        $quote = new Quote($customer);
        $quote->setAuthor($me)->setNumber($this->quotes->nextNumber($quote->getCreatedAt()));
        if (null !== $validUntil) {
            $quote->setValidUntil($validUntil);
        }
        foreach ($items as $item) {
            $quote->addItem($item);
        }
        $this->em->persist($quote);
        $this->em->persist(new UserLog($customer, 'Quote created', $quote->getNumber(), $me));
        $this->em->flush();

        return $this->json($quote->toArray(true), Response::HTTP_CREATED);
    }

    /**
     * {"status": "sent" | "accepted" | "declined"}. Sales can move any quote forward;
     * a customer can accept or decline a quote that was sent to them.
     */
    #[Route('/{id<\d+>}', methods: ['PATCH'])]
    public function update(int $id, Request $request, #[CurrentUser] User $me): JsonResponse
    {
        $quote = $this->find($id, $me);
        $in = JsonInput::fromRequest($request);
        $status = $in->choice('status', Quote::STATUSES);
        $in->validate();

        if ($status !== $quote->getStatus()) {
            if (!$quote->canMoveTo($status)) {
                throw new ConflictHttpException(\sprintf('A %s quote cannot be marked as %s.', $quote->getStatus(), $status));
            }
            if (!$me->isSales() && 'sent' === $status) {
                throw $this->createAccessDeniedException();
            }
            $quote->setStatus($status);
            $this->em->persist(new UserLog($quote->getCustomer(), 'Quote '.$status, $quote->getNumber(), $me));
            $this->em->flush();
        }

        return $this->json($quote->toArray(true));
    }

    /** Creates the invoice of a quote (the quote becomes accepted). */
    #[Route('/{id<\d+>}/invoice', methods: ['POST'])]
    #[IsGranted('ROLE_SALES')]
    public function invoice(int $id, InvoiceRepository $invoices, #[CurrentUser] User $me): JsonResponse
    {
        $quote = $this->find($id, $me);
        if (null !== $quote->getInvoice()) {
            throw new ConflictHttpException('This quote has already been invoiced.');
        }
        if ('declined' === $quote->getStatus()) {
            throw new ConflictHttpException('A declined quote cannot be invoiced.');
        }
        if ($quote->getCustomer()->getType() === User::TYPE_PROSPECT) {
            // Invoicing a prospect turns them into a customer.
            $quote->getCustomer()->setType(User::TYPE_CUSTOMER);
        }

        $invoice = Invoice::fromQuote($quote);
        $invoice->setNumber($invoices->nextNumber($invoice->getCreatedAt()));
        $quote->setStatus('accepted');
        $this->em->persist($invoice);
        $this->em->persist(new UserLog($quote->getCustomer(), 'Invoice issued', $invoice->getNumber(), $me));
        $this->em->flush();

        return $this->json($invoice->toArray(true), Response::HTTP_CREATED);
    }

    private function find(int $id, User $me): Quote
    {
        $quote = $this->quotes->find($id);
        if (null === $quote || (!$me->isSales() && $quote->getCustomer() !== $me)) {
            throw $this->createNotFoundException('Quote not found.');
        }

        return $quote;
    }
}
