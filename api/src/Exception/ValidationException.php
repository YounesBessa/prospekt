<?php

namespace App\Exception;

use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

/**
 * 422 response carrying per-field error messages.
 */
final class ValidationException extends UnprocessableEntityHttpException
{
    /** @param array<string, string> $fields */
    public function __construct(private readonly array $fields, string $message = 'Please check the highlighted fields.')
    {
        parent::__construct($message);
    }

    /** @return array<string, string> */
    public function getFields(): array
    {
        return $this->fields;
    }
}
