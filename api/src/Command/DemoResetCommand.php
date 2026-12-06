<?php

namespace App\Command;

use App\Repository\UserRepository;
use App\Service\DemoSeeder;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

/**
 * Wipes all data and loads the demo data set (meant to run nightly on the demo server).
 * With --if-empty it only seeds a fresh database (used by the Docker entrypoint).
 */
#[AsCommand(name: 'app:demo:reset', description: 'Wipe the database and load the demo data (demo accounts included)')]
final class DemoResetCommand extends Command
{
    public function __construct(
        private readonly DemoSeeder $seeder,
        private readonly UserRepository $users,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addOption('if-empty', null, InputOption::VALUE_NONE, 'Only seed when the database has no user yet')
            ->addOption('force', 'f', InputOption::VALUE_NONE, 'Do not ask for confirmation');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        if ($input->getOption('if-empty') && $this->users->count([]) > 0) {
            $io->writeln('Database already contains data, nothing to do.');

            return Command::SUCCESS;
        }

        if (!$input->getOption('force') && !$input->getOption('if-empty')
            && !$io->confirm('This deletes ALL users, quotes, invoices and notes. Continue?', false)) {
            return Command::FAILURE;
        }

        $this->seeder->purge();
        $counts = $this->seeder->seed();

        $io->success(\sprintf(
            'Demo data loaded: %d users, %d quotes, %d invoices. Sign in with %s or %s / %s.',
            $counts['users'],
            $counts['quotes'],
            $counts['invoices'],
            DemoSeeder::SALES_EMAIL,
            DemoSeeder::CUSTOMER_EMAIL,
            DemoSeeder::DEMO_PASSWORD,
        ));

        return Command::SUCCESS;
    }
}
