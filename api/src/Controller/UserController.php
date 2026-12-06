<?php

namespace App\Controller;

use App\Entity\User;
use App\Repository\UserRepository;
use App\Service\JsonInput;
use App\Service\UserManager;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/users')]
#[IsGranted('ROLE_SALES')]
final class UserController extends AbstractController
{
    /** GET /api/users?type=customer,prospect&limit=10 (newest first). */
    #[Route('', methods: ['GET'])]
    public function list(Request $request, UserRepository $users): JsonResponse
    {
        $types = array_values(array_intersect(
            explode(',', (string) $request->query->get('type', 'customer,prospect')),
            User::TYPES,
        ));
        $limit = $request->query->getInt('limit') ?: null;
        $limit = null === $limit ? null : min(max($limit, 1), 200);

        return $this->json(array_map(
            static fn (User $u) => $u->toArray(),
            $users->findByTypes($types ?: [User::TYPE_CUSTOMER, User::TYPE_PROSPECT], $limit),
        ));
    }

    #[Route('/{id<\d+>}', methods: ['GET'])]
    public function show(int $id, UserRepository $users): JsonResponse
    {
        $contact = $users->find($id) ?? throw $this->createNotFoundException('User not found.');

        return $this->json($contact->toArray());
    }

    /** A salesperson adds a prospect, or a customer (optionally with a password so they can sign in). */
    #[Route('', methods: ['POST'])]
    public function create(Request $request, UserManager $manager, #[CurrentUser] User $me): JsonResponse
    {
        $in = JsonInput::fromRequest($request);
        $type = $in->choice('type', [User::TYPE_CUSTOMER, User::TYPE_PROSPECT], User::TYPE_PROSPECT);
        if (User::TYPE_PROSPECT === $type && null !== $in->string('password')) {
            $in->fail('password', 'Prospects cannot sign in: leave the password empty.');
        }
        $in->validate();

        [$user, $mail] = $manager->create($in, $type, false, $me);

        return $this->json(['user' => $user->toArray(), 'email' => $mail], Response::HTTP_CREATED);
    }
}
