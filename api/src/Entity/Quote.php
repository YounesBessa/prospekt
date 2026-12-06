<?php

namespace App\Entity;

use App\Repository\QuoteRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: QuoteRepository::class)]
#[ORM\UniqueConstraint(name: 'uniq_quote_number', columns: ['number'])]
class Quote extends BillingDocument
{
    public const STATUSES = ['draft', 'sent', 'accepted', 'declined'];

    /** Allowed status changes. */
    public const TRANSITIONS = [
        'draft' => ['sent'],
        'sent' => ['accepted', 'declined'],
        'accepted' => [],
        'declined' => [],
    ];

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private User $customer;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    private ?User $author = null;

    #[ORM\Column(length: 20)]
    private string $status = 'draft';

    #[ORM\Column(nullable: true)]
    private ?\DateTimeImmutable $validUntil = null;

    /** @var Collection<int, QuoteItem> */
    #[ORM\OneToMany(targetEntity: QuoteItem::class, mappedBy: 'quote', cascade: ['persist'], orphanRemoval: true)]
    #[ORM\OrderBy(['id' => 'ASC'])]
    private Collection $items;

    #[ORM\OneToOne(targetEntity: Invoice::class, mappedBy: 'quote')]
    private ?Invoice $invoice = null;

    public function __construct(User $customer)
    {
        parent::__construct();
        $this->customer = $customer;
        $this->items = new ArrayCollection();
        $this->validUntil = $this->createdAt->modify('+30 days');
    }

    public function getCustomer(): User
    {
        return $this->customer;
    }

    public function getAuthor(): ?User
    {
        return $this->author;
    }

    public function setAuthor(?User $author): static
    {
        $this->author = $author;

        return $this;
    }

    public function getStatus(): string
    {
        return $this->status;
    }

    public function setStatus(string $status): static
    {
        $this->status = $status;

        return $this;
    }

    public function canMoveTo(string $status): bool
    {
        return \in_array($status, self::TRANSITIONS[$this->status] ?? [], true);
    }

    public function getValidUntil(): ?\DateTimeImmutable
    {
        return $this->validUntil;
    }

    public function setValidUntil(?\DateTimeImmutable $validUntil): static
    {
        $this->validUntil = $validUntil;

        return $this;
    }

    /** @return Collection<int, QuoteItem> */
    public function getItems(): Collection
    {
        return $this->items;
    }

    public function addItem(QuoteItem $item): static
    {
        if (!$this->items->contains($item)) {
            $this->items->add($item);
            $item->setQuote($this);
        }

        return $this;
    }

    public function getInvoice(): ?Invoice
    {
        return $this->invoice;
    }

    public function setInvoice(?Invoice $invoice): static
    {
        $this->invoice = $invoice;

        return $this;
    }

    public function toArray(bool $withItems = false): array
    {
        return $this->baseArray($withItems) + [
            'status' => $this->status,
            'validUntil' => $this->validUntil?->format(DATE_ATOM),
            'author' => $this->author?->toRef(),
            'invoiceId' => $this->invoice?->getId(),
        ];
    }
}
