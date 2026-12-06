<?php

namespace App\Service;

use App\Entity\ApiToken;
use App\Entity\Invoice;
use App\Entity\InvoiceItem;
use App\Entity\Quote;
use App\Entity\QuoteItem;
use App\Entity\User;
use App\Entity\UserLog;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/**
 * Wipes the database and loads a realistic demo data set. Dates are relative to
 * "now" so the demo always looks recent, whenever it is reset.
 */
final class DemoSeeder
{
    public const DEMO_PASSWORD = 'demo-password';
    public const SALES_EMAIL = 'demo@example.com';
    public const CUSTOMER_EMAIL = 'customer@example.com';

    /** Catalogue used to build quotes: name => [unit price in cents, VAT rate]. */
    private const CATALOGUE = [
        'Showcase website (5 pages)' => [240000, 20.0],
        'E-commerce website' => [690000, 20.0],
        'Logo and visual identity' => [95000, 20.0],
        'SEO audit' => [45000, 20.0],
        'Hosting and maintenance (1 year)' => [36000, 20.0],
        'Photo shoot (half day)' => [52000, 20.0],
        'Copywriting (per page)' => [18000, 20.0],
        'Training session (2 hours)' => [30000, 20.0],
        'Online booking module' => [120000, 20.0],
        'Monthly newsletter setup' => [40000, 20.0],
    ];

    private \DateTimeImmutable $now;

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly UserPasswordHasherInterface $hasher,
    ) {
    }

    public function purge(): void
    {
        foreach ([ApiToken::class, UserLog::class, InvoiceItem::class, Invoice::class, QuoteItem::class, Quote::class, User::class] as $class) {
            $this->em->createQuery("DELETE FROM $class e")->execute();
        }
        $this->em->clear();
    }

    /** @return array<string, int> number of rows created per entity */
    public function seed(): array
    {
        $this->now = new \DateTimeImmutable('today 09:00');
        $sales = $this->user(User::TYPE_SALES, 'Camille Durand', null, self::SALES_EMAIL, '+33 6 12 45 78 90', 400);
        $password = $this->hasher->hashPassword($sales, self::DEMO_PASSWORD);
        $sales->setPassword($password);
        $colleague = $this->user(User::TYPE_SALES, 'Hugo Lambert', null, 'hugo.lambert@example.com', '+33 6 98 76 54 32', 380);
        $colleague->setPassword($password);

        // Customers (the first one is the customer demo account).
        $customers = [
            $this->user(User::TYPE_CUSTOMER, 'Claire Martin', 'Boulangerie Martin', self::CUSTOMER_EMAIL, '+33 4 78 12 34 56', 320, '41234567800012', 'FR32412345678'),
            $this->user(User::TYPE_CUSTOMER, 'Julien Moreau', 'Atelier Lumen', 'julien@atelier-lumen.example', '+33 1 42 56 78 90', 290, '52345678900021', 'FR45523456789'),
            $this->user(User::TYPE_CUSTOMER, 'Sophie Girard', 'Café des Arts', 'contact@cafedesarts.example', '+33 5 56 44 22 11', 240, '63456789000034', 'FR58634567890'),
            $this->user(User::TYPE_CUSTOMER, 'Thomas Petit', 'Garage Petit & Fils', 'thomas@garagepetit.example', '+33 3 20 55 66 77', 200, '74567890100045', 'FR71745678901'),
            $this->user(User::TYPE_CUSTOMER, 'Inès Benali', 'Studio Pixelle', 'ines@pixelle.example', '+33 6 33 22 11 00', 150, '85678901200056', 'FR84856789012'),
            $this->user(User::TYPE_CUSTOMER, 'Marc Lefèvre', 'Hôtel Les Tilleuls', 'reception@lestilleuls.example', '+33 4 93 87 65 43', 110, '96789012300067', 'FR97967890123'),
            $this->user(User::TYPE_CUSTOMER, 'Élodie Roux', null, 'elodie.roux@example.net', '+33 6 45 67 89 01', 60),
        ];
        $customers[0]->setPassword($password);

        $prospects = [
            $this->user(User::TYPE_PROSPECT, 'Antoine Faure', 'Verdure Paysages', 'a.faure@verdure.example', '+33 2 99 11 22 33', 45, '10234567800078'),
            $this->user(User::TYPE_PROSPECT, 'Nadia Chevalier', 'Cabinet Chevalier Avocats', 'nadia@chevalier-avocats.example', '+33 1 53 00 11 22', 30, '21345678900089'),
            $this->user(User::TYPE_PROSPECT, 'Lucas Bernard', 'Nordline Logistique', 'lucas.bernard@nordline.example', '+33 3 28 44 55 66', 21, '32456789000090'),
            $this->user(User::TYPE_PROSPECT, 'Manon Dubois', 'Optique Dubois', 'manon@optiquedubois.example', '+33 4 72 33 44 55', 12),
            $this->user(User::TYPE_PROSPECT, 'Yanis Mercier', null, 'yanis.mercier@example.org', '+33 7 81 23 45 67', 6),
            $this->user(User::TYPE_PROSPECT, 'Léa Fontaine', 'Fleurs de Léa', 'lea@fleursdelea.example', '+33 5 61 22 33 44', 2),
        ];

        foreach ([...$customers, ...$prospects] as $contact) {
            $event = User::TYPE_PROSPECT === $contact->getType() ? 'New prospect added' : 'New customer registered';
            $this->log($contact, $event, null, $sales, $contact->getCreatedAt());
        }

        // [customer index, days ago, status, items (name => quantity), invoice status or null]
        $deals = [
            [0, 300, 'accepted', ['Showcase website (5 pages)' => 1, 'Logo and visual identity' => 1, 'Hosting and maintenance (1 year)' => 1], 'paid'],
            [1, 270, 'accepted', ['E-commerce website' => 1, 'Photo shoot (half day)' => 2], 'paid'],
            [2, 220, 'accepted', ['Showcase website (5 pages)' => 1, 'Online booking module' => 1], 'paid'],
            [3, 180, 'accepted', ['SEO audit' => 1, 'Copywriting (per page)' => 4], 'paid'],
            [4, 120, 'accepted', ['Logo and visual identity' => 1, 'Monthly newsletter setup' => 1], 'paid'],
            [0, 75, 'accepted', ['Training session (2 hours)' => 2, 'Monthly newsletter setup' => 1], 'pending'],
            [5, 60, 'accepted', ['Showcase website (5 pages)' => 1, 'Online booking module' => 1, 'Photo shoot (half day)' => 1], 'pending'],
            [6, 40, 'accepted', ['Copywriting (per page)' => 3], 'canceled'],
            [1, 25, 'accepted', ['Hosting and maintenance (1 year)' => 1, 'SEO audit' => 1], 'pending'],
            [2, 14, 'sent', ['Monthly newsletter setup' => 1, 'Copywriting (per page)' => 2], null],
            [0, 6, 'sent', ['E-commerce website' => 1, 'Hosting and maintenance (1 year)' => 1], null],
            [3, 4, 'declined', ['E-commerce website' => 1], null],
            [7, 9, 'sent', ['Showcase website (5 pages)' => 1, 'SEO audit' => 1], null],
            [8, 3, 'sent', ['Showcase website (5 pages)' => 1, 'Copywriting (per page)' => 5, 'Logo and visual identity' => 1], null],
            [9, 1, 'draft', ['Training session (2 hours)' => 3], null],
            [10, 0, 'draft', ['Logo and visual identity' => 1, 'Showcase website (5 pages)' => 1], null],
        ];

        $contacts = [...$customers, ...$prospects];
        $quoteNumbers = $invoiceNumbers = [];
        foreach ($deals as [$index, $daysAgo, $status, $lines, $invoiceStatus]) {
            $customer = $contacts[$index];
            $date = $this->daysAgo($daysAgo, 10 + ($index % 6));
            $author = 0 === $index % 3 ? $colleague : $sales;

            $quote = (new Quote($customer))->setAuthor($author)->setStatus($status);
            $quote->setCreatedAt($date)->setValidUntil($date->modify('+30 days'));
            $quote->setNumber($this->number('Q', $date, $quoteNumbers));
            foreach ($lines as $name => $qty) {
                [$price, $vat] = self::CATALOGUE[$name];
                $quote->addItem((new QuoteItem())->setName($name)->setQuantity($qty)->setUnitPriceCents($price)->setVatRate($vat));
            }
            $this->em->persist($quote);
            $this->log($customer, 'Quote created', $quote->getNumber(), $author, $date);
            if (\in_array($status, ['accepted', 'declined'], true)) {
                $this->log($customer, 'Quote '.$status, $quote->getNumber(), $author, $date->modify('+2 days'));
            }

            if (null !== $invoiceStatus) {
                $issued = $date->modify('+3 days');
                $invoice = Invoice::fromQuote($quote);
                $invoice->setCreatedAt($issued);
                $invoice->setIssuedAt($issued)->setDueAt($issued->modify('+30 days'));
                $invoice->setNumber($this->number('INV', $issued, $invoiceNumbers));
                $invoice->setStatus($invoiceStatus);
                if ('paid' === $invoiceStatus) {
                    $invoice->setPaidAt($issued->modify('+12 days'));
                }
                if ('pending' === $invoiceStatus && 0 === $index) {
                    $invoice->setPaymentLink('https://pay.example.com/'.strtolower($invoice->getNumber()));
                }
                $this->em->persist($invoice);
                $this->log($customer, 'Invoice issued', $invoice->getNumber(), $author, $issued);
                if ('paid' === $invoiceStatus) {
                    $this->log($customer, 'Payment received', $invoice->getNumber(), $author, $issued->modify('+12 days'));
                } elseif ('canceled' === $invoiceStatus) {
                    $this->log($customer, 'Invoice canceled', $invoice->getNumber().' — project postponed by the customer', $author, $issued->modify('+5 days'));
                }
            }
        }

        // Follow-up notes written by the sales team.
        $notes = [
            [7, 44, 'Outgoing call', 'Met at the Rennes trade fair. Wants a new website before spring.'],
            [7, 10, 'Email sent', 'Sent references of two landscaping websites we built.'],
            [8, 28, 'Meeting', 'Discovery meeting at their office: needs a bilingual site and a contact form.'],
            [8, 2, 'Outgoing call', 'Quote received, will answer after the partners meeting on Friday.'],
            [9, 20, 'Incoming call', 'Asked for a quote for an internal training on the CMS.'],
            [10, 11, 'Email sent', 'Sent our brochure and pricing.'],
            [11, 5, 'Note', 'Referred by Studio Pixelle. Interested in an online booking module.'],
            [12, 1, 'Outgoing call', 'First call: opening a second shop in March, needs a new logo and website.'],
            [0, 8, 'Outgoing call', 'Wants to sell pastries online for the holidays; e-commerce quote sent.'],
            [0, 3, 'Email sent', 'Reminder: invoice due at the end of the month, payment link included.'],
            [2, 15, 'Meeting', 'Reviewed newsletter statistics, suggested a monthly edition.'],
            [3, 4, 'Incoming call', 'Declined the e-commerce quote: budget frozen until next year.'],
            [5, 35, 'Email sent', 'Sent the mock-ups for the booking pages.'],
            [1, 22, 'Outgoing call', 'Renewal of hosting confirmed, SEO audit added.'],
            [6, 38, 'Note', 'Project postponed, call back in three months.'],
        ];
        foreach ($notes as [$index, $daysAgo, $type, $content]) {
            $this->log($contacts[$index], $type, $content, 0 === $index % 2 ? $sales : $colleague, $this->daysAgo($daysAgo, 14 + ($index % 4)));
        }

        $this->em->flush();
        $this->em->clear();

        return [
            'users' => 2 + \count($customers) + \count($prospects),
            'quotes' => \count($deals),
            'invoices' => \count(array_filter($deals, static fn ($d) => null !== $d[4])),
        ];
    }

    private function user(string $type, string $name, ?string $company, string $email, string $tel, int $daysAgo, ?string $siret = null, ?string $vat = null): User
    {
        $user = (new User())
            ->setType($type)
            ->setKind(null === $company ? User::KIND_INDIVIDUAL : User::KIND_COMPANY)
            ->setName($name)
            ->setCompany($company)
            ->setEmail($email)
            ->setTel($tel)
            ->setSiret($siret)
            ->setVatNumber($vat)
            ->setCreatedAt($this->daysAgo($daysAgo, 9));
        $this->em->persist($user);

        return $user;
    }

    private function log(User $target, string $type, ?string $content, ?User $author, \DateTimeImmutable $at): void
    {
        $this->em->persist((new UserLog($target, $type, $content, $author))->setCreatedAt($at));
    }

    private function daysAgo(int $days, int $hour): \DateTimeImmutable
    {
        $date = $this->now->modify("-$days days")->setTime($hour, ($days * 7) % 60);
        $latest = new \DateTimeImmutable('-75 minutes');

        return $date > $latest ? $latest : $date;
    }

    /** @param array<string, int> $counters */
    private function number(string $prefix, \DateTimeImmutable $date, array &$counters): string
    {
        $year = $date->format('Y');
        $counters[$year] = ($counters[$year] ?? 0) + 1;

        return \sprintf('%s-%s-%03d', $prefix, $year, $counters[$year]);
    }
}
