<?php

namespace App\Controller;

use App\Entity\User;
use App\Security\TokenIssuer;
use App\Service\AppMailer;
use App\Service\JsonInput;
use App\Service\UserManager;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\TooManyRequestsHttpException;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api')]
final class AuthController extends AbstractController
{
    /** Public health check, also tells the client whether the demo mode is on. */
    #[Route('/health', methods: ['GET'])]
    public function health(AppMailer $mailer): JsonResponse
    {
        return $this->json(['status' => 'ok', 'demo' => $mailer->isDemo()]);
    }

    /** POST {"email", "password"}: handled by the json_login firewall (see security.yaml). */
    #[Route('/login', methods: ['POST'])]
    public function login(): never
    {
        throw new \LogicException('This route is intercepted by the "login" firewall.');
    }

    /** Self sign-up: creates a customer account (rate limited per IP). */
    #[Route('/register', methods: ['POST'])]
    public function register(
        Request $request,
        UserManager $manager,
        #[Autowire(service: 'limiter.register')]
        RateLimiterFactoryInterface $registerLimiter,
    ): JsonResponse {
        $limit = $registerLimiter->create($request->getClientIp() ?? 'unknown')->consume();
        if (!$limit->isAccepted()) {
            throw new TooManyRequestsHttpException($limit->getRetryAfter()->getTimestamp() - time(), 'Too many sign-ups from your network. Please try again later.');
        }

        [$user] = $manager->create(JsonInput::fromRequest($request), User::TYPE_CUSTOMER, true, null);

        return $this->json($user->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/me', methods: ['GET'])]
    public function me(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json($user->toArray());
    }

    /** Revokes the bearer token used for this request. */
    #[Route('/logout', methods: ['POST'])]
    public function logout(Request $request, TokenIssuer $issuer): JsonResponse
    {
        $header = (string) $request->headers->get('Authorization');
        if (str_starts_with($header, 'Bearer ')) {
            $issuer->revoke(substr($header, 7));
        }

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }
}
