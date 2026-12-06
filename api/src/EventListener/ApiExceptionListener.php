<?php

namespace App\EventListener;

use App\Exception\ValidationException;
use Psr\Log\LoggerInterface;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Turns every exception thrown under /api into a JSON {"error": "..."} response.
 */
#[AsEventListener(event: KernelEvents::EXCEPTION, priority: -10)]
final class ApiExceptionListener
{
    public function __construct(private readonly LoggerInterface $logger)
    {
    }

    public function __invoke(ExceptionEvent $event): void
    {
        if (!str_starts_with($event->getRequest()->getPathInfo(), '/api')) {
            return;
        }
        $exception = $event->getThrowable();

        if ($exception instanceof HttpExceptionInterface) {
            $status = $exception->getStatusCode();
            $body = ['error' => $exception->getMessage() ?: 'Request failed.'];
            if ($exception instanceof ValidationException) {
                $body['fields'] = $exception->getFields();
            }
            if (404 === $status && str_contains($body['error'], 'object not found')) {
                $body['error'] = 'Not found.';
            }
            $event->setResponse(new JsonResponse($body, $status, $exception->getHeaders()));

            return;
        }

        $this->logger->error($exception->getMessage(), ['exception' => $exception]);
        $event->setResponse(new JsonResponse(['error' => 'Unexpected server error.'], 500));
    }
}
