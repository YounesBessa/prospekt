<?php

namespace App\Entity;

use App\Repository\InvoiceRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: InvoiceRepository::class)]
#[ORM\UniqueConstraint(name: 'uniq_invoice_number', columns: ['number'])]
class Invoice extends BillingDocument
{
    public const STATUSES = ['pending', 'paid', 'canceled'];

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private User $customer;

    #[ORM\OneToOne(targetEntity: Quote::class, inversedBy: 'invoice')]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    private ?Quote $quote = null;

    #[ORM\Column(length: 20)]
    private string $status = 'pending';

    #[ORM\Column(nullable: true)]
    private ?\DateTimeImmutable $issuedAt = null;

    #[ORM\Column(nullable: true)]
    private ?\DateTimeImmutable $dueAt = null;

    #[ORM\Column(nullable: true)]
    private ?\DateTimeImmutable $paidAt = null;

    /**
     * Optional external payment link (e.g. created by hand in a payment provider's
     * dashboard). Prospekt does not process payments itself.
     */
    #[ORM\Column(length: 500, nullable: true)]
    private ?string $paymentLink = null;

    /** @var Collection<int, InvoiceItem> */
    #[ORM\OneToMany(targetEntity: InvoiceItem::class, mappedBy: 'invoice', cascade: ['persist'], orphanRemoval: true)]
    #[ORM\OrderBy(['id' => 'ASC'])]
    private Collection $items;

    public function __construct(User $customer)
    {
        parent::__construct();
        $this->customer = $customer;
        $this->items = new ArrayCollection();
        $this->issuedAt = $this->createdAt;
        $this->dueAt = $this->createdAt->modify('+30 days');
    }

    /** Builds an invoice with the same lines as an accepted quote. */
    public static function fromQuote(Quote $quote): self
    {
        $invoice = new self($quote->getCustomer());
        $invoice->quote = $quote;
        $quote->setInvoice($invoice);
        foreach ($quote->getItems() as $line) {
            $invoice->addItem((new InvoiceItem())
                ->setName($line->getName())
                ->setDescription($line->getDescription())
                ->setQuantity($line->getQuantity())
                ->setUnitPriceCents($line->getUnitPriceCents())
                ->setVatRate($line->getVatRate()));
        }

        return $invoice;
    }

    public function getCustomer(): User
    {
        return $this->customer;
    }

    public function getQuote(): ?Quote
    {
        return $this->quote;
    }

    public function getStatus(): string
    {
        return $this->status;
    }

    public function setStatus(string $status): static
    {
        if ('paid' === $status && 'paid' !== $this->status) {
            $this->paidAt = new \DateTimeImmutable();
        } elseif ('paid' !== $status) {
            $this->paidAt = null;
        }
        $this->status = $status;

        return $this;
    }

    public function getIssuedAt(): ?\DateTimeImmutable
    {
        return $this->issuedAt;
    }

    public function setIssuedAt(?\DateTimeImmutable $issuedAt): static
    {
        $this->issuedAt = $issuedAt;

        return $this;
    }

    public function getDueAt(): ?\DateTimeImmutable
    {
        return $this->dueAt;
    }

    public function setDueAt(?\DateTimeImmutable $dueAt): static
    {
        $this->dueAt = $dueAt;

        return $this;
    }

    public function getPaidAt(): ?\DateTimeImmutable
    {
        return $this->paidAt;
    }

    public function setPaidAt(?\DateTimeImmutable $paidAt): static
    {
        $this->paidAt = $paidAt;

        return $this;
    }

    public function getPaymentLink(): ?string
    {
        return $this->paymentLink;
    }

    public function setPaymentLink(?string $paymentLink): static
    {
        $this->paymentLink = $paymentLink;

        return $this;
    }

    /** @return Collection<int, InvoiceItem> */
    public function getItems(): Collection
    {
        return $this->items;
    }

    public function addItem(InvoiceItem $item): static
    {
        if (!$this->items->contains($item)) {
            $this->items->add($item);
            $item->setInvoice($this);
        }

        return $this;
    }

    public function toArray(bool $withItems = false): array
    {
        return $this->baseArray($withItems) + [
            'status' => $this->status,
            'issuedAt' => $this->issuedAt?->format(DATE_ATOM),
            'dueAt' => $this->dueAt?->format(DATE_ATOM),
            'paidAt' => $this->paidAt?->format(DATE_ATOM),
            'paymentLink' => $this->paymentLink,
            'quoteId' => $this->quote?->getId(),
        ];
    }
}
