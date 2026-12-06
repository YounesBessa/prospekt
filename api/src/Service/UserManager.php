<?php

namespace App\Service;

use App\Entity\User;
use App\Entity\UserLog;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/**
 * Validates and creates users (self sign-up and "add user" by a salesperson).
 */
final class UserManager
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly UserRepository $users,
        private readonly UserPasswordHasherInterface $hasher,
        private readonly AppMailer $mailer,
    ) {
    }

    /**
     * @param string      $type     customer or prospect
     * @param bool        $password whether a password is required
     *
     * @return array{0: User, 1: string} the user and the welcome e-mail status
     */
    public function create(JsonInput $in, string $type, bool $passwordRequired, ?User $author): array
    {
        $kind = $in->choice('kind', [User::KIND_INDIVIDUAL, User::KIND_COMPANY], User::KIND_INDIVIDUAL);
        $name = $in->string('name', true, 100, 'Name');
        $email = $in->email('email');
        $tel = $in->string('tel', false, 30);
        if (null !== $tel && !preg_match('/^\+?[0-9 .()-]{6,30}$/', $tel)) {
            $in->fail('tel', 'Please enter a valid phone number.');
        }

        $company = $siret = $vat = null;
        if (User::KIND_COMPANY === $kind) {
            $company = $in->string('company', true, 120, 'Company name');
            $siret = $in->string('siret', false, 20);
            if (null !== $siret) {
                $siret = preg_replace('/\s+/', '', $siret);
                if (!preg_match('/^\d{14}$/', $siret)) {
                    $in->fail('siret', 'A SIRET number has 14 digits.');
                }
            }
            $vat = $in->string('vatNumber', false, 20);
            if (null !== $vat) {
                $vat = strtoupper(preg_replace('/\s+/', '', $vat));
                if (!preg_match('/^[A-Z]{2}[0-9A-Z]{2,13}$/', $vat)) {
                    $in->fail('vatNumber', 'Expected format: FR32123568941.');
                }
            }
        }

        $password = $in->string('password', $passwordRequired, 4096, 'Password');
        if (null !== $password && mb_strlen($password) < 8) {
            $in->fail('password', 'At least 8 characters.');
        }

        if (null !== $email && null !== $this->users->findOneBy(['email' => mb_strtolower($email)])) {
            $in->fail('email', 'An account already exists with this e-mail.');
        }
        $in->validate();

        $user = (new User())
            ->setType($type)
            ->setKind($kind)
            ->setName($name)
            ->setEmail($email)
            ->setTel($tel)
            ->setCompany($company)
            ->setSiret($siret)
            ->setVatNumber($vat);
        if (null !== $password) {
            $user->setPassword($this->hasher->hashPassword($user, $password));
        }

        $event = User::TYPE_PROSPECT === $type ? 'New prospect added' : 'New customer registered';
        $this->em->persist($user);
        $this->em->persist(new UserLog($user, $event, null, $author));
        $this->em->flush();

        $mail = 'skipped';
        if (User::TYPE_CUSTOMER === $type && null !== $password) {
            $mail = $this->mailer->send(
                $user->getEmail(),
                'Welcome to Prospekt',
                "Hello {$user->getName()},\n\nYour Prospekt customer account is ready. Sign in with this e-mail address to follow your quotes and invoices.\n",
            );
        }

        return [$user, $mail];
    }
}
