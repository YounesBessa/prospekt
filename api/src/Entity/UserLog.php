<?php

namespace App\Entity;

use App\Repository\UserLogRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/**
 * A history entry about a contact: a note written by a salesperson
 * ("Outgoing call", "Meeting"...) or an event logged by the app ("Quote created"...).
 */
#[ORM\Entity(repositoryClass: UserLogRepository::class)]
#[ORM\Index(name: 'idx_user_log_created', columns: ['created_at'])]
class UserLog
{
    /** Categories a salesperson can pick when adding a note. */
    public const NOTE_TYPES = ['Outgoing call', 'Incoming call', 'Email sent', 'Meeting', 'Note'];

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    private ?User $author = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private User $target;

    #[ORM\Column(length: 60)]
    private string $type;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $content = null;

    #[ORM\Column]
    private \DateTimeImmutable $createdAt;

    public function __construct(User $target, string $type, ?string $content = null, ?User $author = null)
    {
        $this->target = $target;
        $this->type = $type;
        $this->content = $content;
        $this->author = $author;
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getAuthor(): ?User
    {
        return $this->author;
    }

    public function getTarget(): User
    {
        return $this->target;
    }

    public function getType(): string
    {
        return $this->type;
    }

    public function getContent(): ?string
    {
        return $this->content;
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

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'content' => $this->content,
            'createdAt' => $this->createdAt->format(DATE_ATOM),
            'author' => $this->author?->toRef(),
            'target' => $this->target->toRef(),
        ];
    }
}
