<?php

namespace App\Entity;

use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

/**
 * Fields and totals shared by quotes and invoices.
 */
#[ORM\MappedSuperclass]
abstract class BillingDocument
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    protected ?int $id = null;

    #[ORM\Column(length: 20)]
    protected string $number = '';

    #[ORM\Column]
    protected \DateTimeImmutable $createdAt;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    /** @return Collection<int, LineItem> */
    abstract public function getItems(): Collection;

    abstract public function getCustomer(): User;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getNumber(): string
    {
        return $this->number;
    }

    public function setNumber(string $number): static
    {
        $this->number = $number;

        return $this;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function setCreatedAt(\DateTimeImmutable $createdAt): static
    {
        $this->createdAt = $createdAt;

        return $this;
    }

    public function getSubtotalCents(): int
    {
        $sum = 0;
        foreach ($this->getItems() as $item) {
            $sum += $item->getTotalCents();
        }

        return $sum;
    }

    public function getVatCents(): int
    {
        $sum = 0;
        foreach ($this->getItems() as $item) {
            $sum += $item->getVatCents();
        }

        return $sum;
    }

    public function getTotalCents(): int
    {
        return $this->getSubtotalCents() + $this->getVatCents();
    }

    protected function baseArray(bool $withItems): array
    {
        $data = [
            'id' => $this->id,
            'number' => $this->number,
            'customer' => $this->getCustomer()->toRef(),
            'createdAt' => $this->createdAt->format(DATE_ATOM),
            'subtotalCents' => $this->getSubtotalCents(),
            'vatCents' => $this->getVatCents(),
            'totalCents' => $this->getTotalCents(),
        ];
        if ($withItems) {
            $data['items'] = array_map(static fn (LineItem $i) => $i->toArray(), $this->getItems()->toArray());
        }

        return $data;
    }
}
