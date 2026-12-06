<?php

namespace App\Entity;

use App\Repository\UserRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

/**
 * A person known by the CRM: a salesperson (can sign in and manage everything),
 * a customer (can sign in and see their own quotes/invoices) or a prospect (no login).
 */
#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\Table(name: '`user`')]
#[ORM\UniqueConstraint(name: 'uniq_user_email', columns: ['email'])]
#[ORM\HasLifecycleCallbacks]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    public const TYPE_SALES = 'sales';
    public const TYPE_CUSTOMER = 'customer';
    public const TYPE_PROSPECT = 'prospect';
    public const TYPES = [self::TYPE_SALES, self::TYPE_CUSTOMER, self::TYPE_PROSPECT];

    public const KIND_INDIVIDUAL = 'individual';
    public const KIND_COMPANY = 'company';

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 20)]
    private string $type = self::TYPE_PROSPECT;

    #[ORM\Column(length: 20)]
    private string $kind = self::KIND_INDIVIDUAL;

    #[ORM\Column(length: 180)]
    private string $email = '';

    #[ORM\Column(length: 30, nullable: true)]
    private ?string $tel = null;

    #[ORM\Column(length: 100)]
    private string $name = '';

    #[ORM\Column(length: 120, nullable: true)]
    private ?string $company = null;

    /** Hashed password; null for prospects and customers without a login. */
    #[ORM\Column(nullable: true)]
    private ?string $password = null;

    #[ORM\Column(length: 20, nullable: true)]
    private ?string $siret = null;

    #[ORM\Column(length: 20, nullable: true)]
    private ?string $vatNumber = null;

    #[ORM\Column]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column]
    private \DateTimeImmutable $updatedAt;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = $this->createdAt;
    }

    #[ORM\PreUpdate]
    public function touch(): void
    {
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getType(): string
    {
        return $this->type;
    }

    public function setType(string $type): static
    {
        $this->type = $type;

        return $this;
    }

    public function isSales(): bool
    {
        return self::TYPE_SALES === $this->type;
    }

    public function getKind(): string
    {
        return $this->kind;
    }

    public function setKind(string $kind): static
    {
        $this->kind = $kind;

        return $this;
    }

    public function getEmail(): string
    {
        return $this->email;
    }

    public function setEmail(string $email): static
    {
        $this->email = mb_strtolower(trim($email));

        return $this;
    }

    public function getTel(): ?string
    {
        return $this->tel;
    }

    public function setTel(?string $tel): static
    {
        $this->tel = $tel;

        return $this;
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

    public function getCompany(): ?string
    {
        return $this->company;
    }

    public function setCompany(?string $company): static
    {
        $this->company = $company;

        return $this;
    }

    public function getPassword(): ?string
    {
        return $this->password;
    }

    public function setPassword(?string $password): static
    {
        $this->password = $password;

        return $this;
    }

    public function getSiret(): ?string
    {
        return $this->siret;
    }

    public function setSiret(?string $siret): static
    {
        $this->siret = $siret;

        return $this;
    }

    public function getVatNumber(): ?string
    {
        return $this->vatNumber;
    }

    public function setVatNumber(?string $vatNumber): static
    {
        $this->vatNumber = $vatNumber;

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

    public function getUpdatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function getUserIdentifier(): string
    {
        return $this->email;
    }

    public function getRoles(): array
    {
        return match ($this->type) {
            self::TYPE_SALES => ['ROLE_USER', 'ROLE_SALES'],
            self::TYPE_CUSTOMER => ['ROLE_USER', 'ROLE_CUSTOMER'],
            default => ['ROLE_USER'],
        };
    }

    #[\Deprecated]
    public function eraseCredentials(): void
    {
    }

    /** Public representation (never includes the password hash). */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'kind' => $this->kind,
            'name' => $this->name,
            'company' => $this->company,
            'email' => $this->email,
            'tel' => $this->tel,
            'siret' => $this->siret,
            'vatNumber' => $this->vatNumber,
            'createdAt' => $this->createdAt->format(DATE_ATOM),
        ];
    }

    /** Short reference used inside quotes, invoices and notes. */
    public function toRef(): array
    {
        return ['id' => $this->id, 'name' => $this->name, 'company' => $this->company];
    }
}
