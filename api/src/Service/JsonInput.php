<?php

namespace App\Service;

use App\Exception\ValidationException;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;

/**
 * Small helper to read and validate a JSON request body.
 * Errors are collected per field and thrown together by validate().
 */
final class JsonInput
{
    /** @var array<string, string> */
    private array $errors = [];

    private function __construct(private readonly array $data)
    {
    }

    public static function fromRequest(Request $request): self
    {
        $content = trim($request->getContent());
        if ('' === $content) {
            return new self([]);
        }
        try {
            $data = json_decode($content, true, 32, \JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            throw new BadRequestHttpException('The request body is not valid JSON.');
        }
        if (!\is_array($data)) {
            throw new BadRequestHttpException('A JSON object was expected.');
        }

        return new self($data);
    }

    public static function fromArray(array $data): self
    {
        return new self($data);
    }

    public function has(string $key): bool
    {
        return \array_key_exists($key, $this->data);
    }

    public function raw(string $key): mixed
    {
        return $this->data[$key] ?? null;
    }

    /** Trimmed string, null when empty. */
    public function string(string $key, bool $required = false, int $max = 255, ?string $label = null): ?string
    {
        $value = $this->data[$key] ?? null;
        if (null !== $value && !\is_string($value) && !\is_int($value) && !\is_float($value)) {
            return $this->fail($key, 'Invalid value.');
        }
        $value = null === $value ? '' : trim((string) $value);
        if ('' === $value) {
            return $required ? $this->fail($key, ($label ?? 'This field').' is required.') : null;
        }
        if (mb_strlen($value) > $max) {
            return $this->fail($key, \sprintf('Maximum %d characters.', $max));
        }

        return $value;
    }

    public function email(string $key): ?string
    {
        $value = $this->string($key, true, 180, 'E-mail');
        if (null !== $value && false === filter_var($value, \FILTER_VALIDATE_EMAIL)) {
            return $this->fail($key, 'Please enter a valid e-mail address.');
        }

        return $value;
    }

    /** @param string[] $choices */
    public function choice(string $key, array $choices, ?string $default = null): ?string
    {
        $value = $this->data[$key] ?? $default;
        if (!\in_array($value, $choices, true)) {
            return $this->fail($key, 'Choose one of: '.implode(', ', $choices).'.');
        }

        return $value;
    }

    public function int(string $key, int $min, int $max, bool $required = true): ?int
    {
        $value = $this->data[$key] ?? null;
        if (null === $value || '' === $value) {
            return $required ? $this->fail($key, 'This field is required.') : null;
        }
        if (!is_numeric($value) || (int) $value != $value || $value < $min || $value > $max) {
            return $this->fail($key, \sprintf('Enter a whole number between %d and %d.', $min, $max));
        }

        return (int) $value;
    }

    public function float(string $key, float $min, float $max): ?float
    {
        $value = $this->data[$key] ?? null;
        if (!is_numeric($value) || $value < $min || $value > $max) {
            return $this->fail($key, \sprintf('Enter a number between %s and %s.', $min, $max));
        }

        return (float) $value;
    }

    public function date(string $key): ?\DateTimeImmutable
    {
        $value = $this->string($key, false, 10);
        if (null === $value) {
            return null;
        }
        $date = \DateTimeImmutable::createFromFormat('!Y-m-d', $value);

        return false === $date ? $this->fail($key, 'Use the YYYY-MM-DD format.') : $date;
    }

    public function url(string $key): ?string
    {
        $value = $this->string($key, false, 500);
        if (null !== $value && (false === filter_var($value, \FILTER_VALIDATE_URL) || !preg_match('#^https?://#i', $value))) {
            return $this->fail($key, 'Please enter a valid http(s) link.');
        }

        return $value;
    }

    /** @return array<int, array<string, mixed>> */
    public function list(string $key, int $maxItems): array
    {
        $value = $this->data[$key] ?? null;
        if (!\is_array($value) || [] === $value || !array_is_list($value)) {
            $this->fail($key, 'At least one item is required.');

            return [];
        }
        if (\count($value) > $maxItems) {
            $this->fail($key, \sprintf('Maximum %d items.', $maxItems));

            return [];
        }

        return array_map(static fn ($v) => \is_array($v) ? $v : [], $value);
    }

    public function fail(string $key, string $message): null
    {
        $this->errors[$key] ??= $message;

        return null;
    }

    /** @return array<string, string> */
    public function errors(): array
    {
        return $this->errors;
    }

    /** Throws a 422 with all collected field errors, if any. */
    public function validate(): void
    {
        if ([] !== $this->errors) {
            throw new ValidationException($this->errors);
        }
    }
}
