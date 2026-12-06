<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/**
 * A product/service line of a quote or an invoice. Amounts are stored in cents.
 */
#[ORM\MappedSuperclass]
abstract class LineItem
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    protected ?int $id = null;

    #[ORM\Column(length: 255)]
    protected string $name = '';

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    protected ?string $description = null;

    #[ORM\Column]
    protected int $quantity = 1;

    #[ORM\Column]
    protected int $unitPriceCents = 0;

    /** VAT rate in percent, e.g. 20 or 5.5. */
    #[ORM\Column]
    protected float $vatRate = 20.0;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function setName(string $name): static
    {
        $this->name = $name;

        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): static
    {
        $this->description = $description;

        return $this;
    }

    public function getQuantity(): int
    {
        return $this->quantity;
    }

    public function setQuantity(int $quantity): static
    {
        $this->quantity = $quantity;

        return $this;
    }

    public function getUnitPriceCents(): int
    {
        return $this->unitPriceCents;
    }

    public function setUnitPriceCents(int $unitPriceCents): static
    {
        $this->unitPriceCents = $unitPriceCents;

        return $this;
    }

    public function getVatRate(): float
    {
        return $this->vatRate;
    }

    public function setVatRate(float $vatRate): static
    {
        $this->vatRate = $vatRate;

        return $this;
    }

    public function getTotalCents(): int
    {
        return $this->quantity * $this->unitPriceCents;
    }

    /** VAT is rounded per line (same rule as the client preview). */
    public function getVatCents(): int
    {
        return (int) round($this->getTotalCents() * $this->vatRate / 100);
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'quantity' => $this->quantity,
            'unitPriceCents' => $this->unitPriceCents,
            'vatRate' => $this->vatRate,
            'totalCents' => $this->getTotalCents(),
        ];
    }
}
