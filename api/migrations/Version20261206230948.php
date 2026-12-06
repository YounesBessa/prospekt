<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261206230948 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Prospekt schema: users, API tokens, quotes, invoices (with lines) and history';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            CREATE TABLE api_token (
                id INT AUTO_INCREMENT NOT NULL,
                token_hash VARCHAR(64) NOT NULL,
                expires_at DATETIME NOT NULL,
                created_at DATETIME NOT NULL,
                user_id INT NOT NULL,
                UNIQUE INDEX uniq_api_token_hash (token_hash),
                INDEX IDX_7BA2F5EBA76ED395 (user_id),
                PRIMARY KEY (id)
            ) DEFAULT CHARACTER SET utf8mb4
        SQL);
        $this->addSql(<<<'SQL'
            CREATE TABLE invoice (
                id INT AUTO_INCREMENT NOT NULL,
                number VARCHAR(20) NOT NULL,
                created_at DATETIME NOT NULL,
                status VARCHAR(20) NOT NULL,
                issued_at DATETIME DEFAULT NULL,
                due_at DATETIME DEFAULT NULL,
                paid_at DATETIME DEFAULT NULL,
                payment_link VARCHAR(500) DEFAULT NULL,
                customer_id INT NOT NULL,
                quote_id INT DEFAULT NULL,
                UNIQUE INDEX UNIQ_90651744DB805178 (quote_id),
                UNIQUE INDEX uniq_invoice_number (number),
                INDEX IDX_906517449395C3F3 (customer_id),
                PRIMARY KEY (id)
            ) DEFAULT CHARACTER SET utf8mb4
        SQL);
        $this->addSql(<<<'SQL'
            CREATE TABLE invoice_item (
                id INT AUTO_INCREMENT NOT NULL,
                name VARCHAR(255) NOT NULL,
                description LONGTEXT DEFAULT NULL,
                quantity INT NOT NULL,
                unit_price_cents INT NOT NULL,
                vat_rate DOUBLE PRECISION NOT NULL,
                invoice_id INT NOT NULL,
                INDEX IDX_1DDE477B2989F1FD (invoice_id),
                PRIMARY KEY (id)
            ) DEFAULT CHARACTER SET utf8mb4
        SQL);
        $this->addSql(<<<'SQL'
            CREATE TABLE quote (
                id INT AUTO_INCREMENT NOT NULL,
                number VARCHAR(20) NOT NULL,
                created_at DATETIME NOT NULL,
                status VARCHAR(20) NOT NULL,
                valid_until DATETIME DEFAULT NULL,
                customer_id INT NOT NULL,
                author_id INT DEFAULT NULL,
                UNIQUE INDEX uniq_quote_number (number),
                INDEX IDX_6B71CBF49395C3F3 (customer_id),
                INDEX IDX_6B71CBF4F675F31B (author_id),
                PRIMARY KEY (id)
            ) DEFAULT CHARACTER SET utf8mb4
        SQL);
        $this->addSql(<<<'SQL'
            CREATE TABLE quote_item (
                id INT AUTO_INCREMENT NOT NULL,
                name VARCHAR(255) NOT NULL,
                description LONGTEXT DEFAULT NULL,
                quantity INT NOT NULL,
                unit_price_cents INT NOT NULL,
                vat_rate DOUBLE PRECISION NOT NULL,
                quote_id INT NOT NULL,
                INDEX IDX_8DFC7A94DB805178 (quote_id),
                PRIMARY KEY (id)
            ) DEFAULT CHARACTER SET utf8mb4
        SQL);
        $this->addSql(<<<'SQL'
            CREATE TABLE `user` (
                id INT AUTO_INCREMENT NOT NULL,
                type VARCHAR(20) NOT NULL,
                kind VARCHAR(20) NOT NULL,
                email VARCHAR(180) NOT NULL,
                tel VARCHAR(30) DEFAULT NULL,
                name VARCHAR(100) NOT NULL,
                company VARCHAR(120) DEFAULT NULL,
                password VARCHAR(255) DEFAULT NULL,
                siret VARCHAR(20) DEFAULT NULL,
                vat_number VARCHAR(20) DEFAULT NULL,
                created_at DATETIME NOT NULL,
                updated_at DATETIME NOT NULL,
                UNIQUE INDEX uniq_user_email (email),
                PRIMARY KEY (id)
            ) DEFAULT CHARACTER SET utf8mb4
        SQL);
        $this->addSql(<<<'SQL'
            CREATE TABLE user_log (
                id INT AUTO_INCREMENT NOT NULL,
                type VARCHAR(60) NOT NULL,
                content LONGTEXT DEFAULT NULL,
                created_at DATETIME NOT NULL,
                author_id INT DEFAULT NULL,
                target_id INT NOT NULL,
                INDEX idx_user_log_created (created_at),
                INDEX IDX_6429094EF675F31B (author_id),
                INDEX IDX_6429094E158E0B66 (target_id),
                PRIMARY KEY (id)
            ) DEFAULT CHARACTER SET utf8mb4
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE
                api_token
            ADD
                CONSTRAINT FK_7BA2F5EBA76ED395 FOREIGN KEY (user_id) REFERENCES `user` (id) ON DELETE CASCADE
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE
                invoice
            ADD
                CONSTRAINT FK_906517449395C3F3 FOREIGN KEY (customer_id) REFERENCES `user` (id) ON DELETE CASCADE
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE
                invoice
            ADD
                CONSTRAINT FK_90651744DB805178 FOREIGN KEY (quote_id) REFERENCES quote (id) ON DELETE
            SET
                NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE
                invoice_item
            ADD
                CONSTRAINT FK_1DDE477B2989F1FD FOREIGN KEY (invoice_id) REFERENCES invoice (id) ON DELETE CASCADE
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE
                quote
            ADD
                CONSTRAINT FK_6B71CBF49395C3F3 FOREIGN KEY (customer_id) REFERENCES `user` (id) ON DELETE CASCADE
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE
                quote
            ADD
                CONSTRAINT FK_6B71CBF4F675F31B FOREIGN KEY (author_id) REFERENCES `user` (id) ON DELETE
            SET
                NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE
                quote_item
            ADD
                CONSTRAINT FK_8DFC7A94DB805178 FOREIGN KEY (quote_id) REFERENCES quote (id) ON DELETE CASCADE
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE
                user_log
            ADD
                CONSTRAINT FK_6429094EF675F31B FOREIGN KEY (author_id) REFERENCES `user` (id) ON DELETE
            SET
                NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE
                user_log
            ADD
                CONSTRAINT FK_6429094E158E0B66 FOREIGN KEY (target_id) REFERENCES `user` (id) ON DELETE CASCADE
        SQL);
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE api_token DROP FOREIGN KEY FK_7BA2F5EBA76ED395');
        $this->addSql('ALTER TABLE invoice DROP FOREIGN KEY FK_906517449395C3F3');
        $this->addSql('ALTER TABLE invoice DROP FOREIGN KEY FK_90651744DB805178');
        $this->addSql('ALTER TABLE invoice_item DROP FOREIGN KEY FK_1DDE477B2989F1FD');
        $this->addSql('ALTER TABLE quote DROP FOREIGN KEY FK_6B71CBF49395C3F3');
        $this->addSql('ALTER TABLE quote DROP FOREIGN KEY FK_6B71CBF4F675F31B');
        $this->addSql('ALTER TABLE quote_item DROP FOREIGN KEY FK_8DFC7A94DB805178');
        $this->addSql('ALTER TABLE user_log DROP FOREIGN KEY FK_6429094EF675F31B');
        $this->addSql('ALTER TABLE user_log DROP FOREIGN KEY FK_6429094E158E0B66');
        $this->addSql('DROP TABLE api_token');
        $this->addSql('DROP TABLE invoice');
        $this->addSql('DROP TABLE invoice_item');
        $this->addSql('DROP TABLE quote');
        $this->addSql('DROP TABLE quote_item');
        $this->addSql('DROP TABLE `user`');
        $this->addSql('DROP TABLE user_log');
    }
}
