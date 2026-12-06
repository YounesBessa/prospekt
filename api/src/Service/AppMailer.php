<?php

namespace App\Service;

use Psr\Log\LoggerInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;

/**
 * Sends the few e-mails of the app. In demo mode (APP_DEMO=1) nothing is sent:
 * the message is only written to the log.
 */
final class AppMailer
{
    public const SENT = 'sent';
    public const DISABLED = 'disabled';
    public const FAILED = 'failed';

    public function __construct(
        private readonly MailerInterface $mailer,
        private readonly LoggerInterface $logger,
        #[Autowire(env: 'bool:APP_DEMO')]
        private readonly bool $demo,
        #[Autowire(env: 'MAILER_FROM')]
        private readonly string $from,
    ) {
    }

    /** @return self::SENT|self::DISABLED|self::FAILED */
    public function send(string $to, string $subject, string $text): string
    {
        if ($this->demo) {
            $this->logger->info('E-mail not sent (demo mode).', ['to' => $to, 'subject' => $subject]);

            return self::DISABLED;
        }

        try {
            $this->mailer->send((new Email())->from($this->from)->to($to)->subject($subject)->text($text));
        } catch (TransportExceptionInterface $e) {
            $this->logger->error('E-mail could not be sent.', ['to' => $to, 'error' => $e->getMessage()]);

            return self::FAILED;
        }

        return self::SENT;
    }

    public function isDemo(): bool
    {
        return $this->demo;
    }
}
