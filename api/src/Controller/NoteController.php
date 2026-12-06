<?php

namespace App\Controller;

use App\Entity\User;
use App\Entity\UserLog;
use App\Repository\UserLogRepository;
use App\Repository\UserRepository;
use App\Service\JsonInput;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Security\Http\Attribute\IsGranted;

/**
 * Notes and history (stored as UserLog entries).
 */
#[Route('/api/notes')]
final class NoteController extends AbstractController
{
    /** GET /api/notes?user=12&limit=50 — newest first. Customers only see entries about themselves. */
    #[Route('', methods: ['GET'])]
    public function list(Request $request, UserLogRepository $logs, #[CurrentUser] User $me): JsonResponse
    {
        $target = $request->query->getInt('user') ?: null;
        $limit = min(max($request->query->getInt('limit', 100), 1), 200);

        return $this->json(array_map(
            static fn (UserLog $l) => $l->toArray(),
            $logs->findVisibleTo($me, $target, $limit),
        ));
    }

    /** {"targetId": 3, "type": "Outgoing call", "content": "..."} */
    #[Route('', methods: ['POST'])]
    #[IsGranted('ROLE_SALES')]
    public function create(
        Request $request,
        UserRepository $users,
        EntityManagerInterface $em,
        #[CurrentUser] User $me,
    ): JsonResponse {
        $in = JsonInput::fromRequest($request);
        $target = null;
        $targetId = $in->int('targetId', 1, \PHP_INT_MAX);
        if (null !== $targetId) {
            $target = $users->find($targetId);
            if (null === $target || $target->isSales()) {
                $in->fail('targetId', 'Choose a customer or a prospect.');
            }
        }
        $type = $in->choice('type', UserLog::NOTE_TYPES);
        $content = $in->string('content', false, 2000);
        $in->validate();

        $note = new UserLog($target, $type, $content, $me);
        $em->persist($note);
        $em->flush();

        return $this->json($note->toArray(), Response::HTTP_CREATED);
    }
}
