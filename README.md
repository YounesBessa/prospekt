# Prospekt

A small CRM for sales teams: follow prospects and customers, build quotes line by line, turn them into invoices and log every call, e-mail and meeting.

**Live demo:** https://prospekt.demo.younesbessa.com (demo account in “Run it locally”, data resets nightly)

![Prospekt dashboard](docs/screenshots/dashboard.png)

> School project (NFactory / needforschool, Dec 2022 – Feb 2023), team of 5 — my role: front-end screens (landing, sign-in, sign-up, add user, notes). Reworked in 2026: API upgraded and wired to the client, demo mode.

## Features

- **Two roles**: salespeople manage everything; customers sign in to see and answer their own quotes and invoices.
- **Prospects & customers** list with search, and a form to add a prospect or a customer (company, SIRET, VAT number).
- **Quotes** built line by line (quantity, unit price, VAT, live totals), sent, accepted or declined, then **turned into an invoice** in one click.
- **Invoices** with status (pending / paid / canceled), due date and an optional payment link.
- **History & notes**: every call, e-mail, quote and payment is logged per contact.
- **Dashboard** with open quotes, unpaid invoices, latest contacts and activity; responsive down to phone width.

| Landing | Quote | Mobile |
| --- | --- | --- |
| ![Landing page](docs/screenshots/landing.png) | ![A quote](docs/screenshots/quote.png) | ![Dashboard on a phone](docs/screenshots/mobile-dashboard.png) |

## Tech stack

**PHP 8.4 · Symfony 7.4 LTS · Doctrine ORM 3 · MariaDB 12.3 · Next.js 16 · React 19 · TypeScript · styled-components**

## Run it locally

```bash
cp .env.example .env                              # then change APP_SECRET
docker compose -f compose.demo.yaml up -d --build
```

Open <http://localhost:4180> and sign in with a demo account (password `demo-password`):

| Role     | E-mail                 |
| -------- | ---------------------- |
| Sales    | `demo@example.com`     |
| Customer | `customer@example.com` |

Reset the demo data at any time (meant for a nightly cron):
`docker compose -f compose.demo.yaml exec api php bin/console app:demo:reset --force`

<details><summary>Without Docker (development)</summary>

```bash
# API (needs PHP 8.4 + a MariaDB/MySQL database, see api/.env)
cd api && composer install
php bin/console doctrine:migrations:migrate && php bin/console app:demo:reset --force
php -S localhost:8000 -t public

# Client
cd client && npm ci && npm run dev               # http://localhost:3000

# Checks
cd api && php bin/phpunit && composer audit
cd client && npm run lint && npm run type-check && npm test && npm run build
```

</details>

## How it works

```mermaid
flowchart LR
  Browser -- "Next.js pages (static or next start)" --> Client[client/ · Next.js]
  Browser -- "JSON + Bearer token" --> API[api/ · Symfony REST API]
  API -- Doctrine ORM --> DB[(MariaDB)]
```

The client is a set of client-rendered Next.js pages; it calls the Symfony API with a bearer token obtained from `POST /api/login` (random token, only its SHA-256 hash is stored, expires after 12 h). Logins are throttled (5 failures per minute) and sign-ups rate limited. Quotes and invoices store their lines in cents; totals and VAT are computed by the API. History entries are written automatically (quote created, invoice issued, payment received…) or added by hand as notes. With `APP_DEMO=1` the API seeds demo data on first start and never sends e-mails (they are logged instead).

<details><summary>Project structure</summary>

```
api/                      Symfony 7.4 REST API
  src/Controller/         auth, users, quotes, invoices, notes, dashboard
  src/Entity/             User, Quote(+Item), Invoice(+Item), UserLog, ApiToken
  src/Security/           bearer tokens, JSON login handler
  src/Service/            demo seeder, mailer (disabled in demo), input validation
  src/Command/            app:demo:reset
  migrations/             Doctrine migration (schema from scratch)
  tests/Functional/       API tests (SQLite)
client/                   Next.js 16 front end (pages router)
  src/screens/            one folder per page
  src/components/         sidebar, layout, UI kit, tables, forms
  src/utils/              formatting and quote line helpers (+ unit tests)
compose.demo.yaml         API + database + client
docs/screenshots/         README images
```

</details>

<details><summary>Configuration</summary>

Docker demo (root `.env`, see `.env.example`):

| Variable                       | Default                        | Purpose                                       |
| ------------------------------ | ------------------------------ | --------------------------------------------- |
| `APP_SECRET`                   | placeholder                    | Symfony secret, set a long random value       |
| `APP_DEMO`                     | `1`                            | Seed demo data on first start, no e-mails     |
| `DB_PASSWORD` / `DB_ROOT_PASSWORD` | `prospekt` / placeholder   | MariaDB credentials                           |
| `CORS_ALLOW_ORIGIN`            | localhost on any port          | Origins allowed to call the API (regex)       |
| `MAILER_DSN`                   | `null://null`                  | Symfony Mailer transport (when not in demo)   |
| `API_PORT` / `CLIENT_PORT`     | `4181` / `4180`                | Host ports                                    |
| `PUBLIC_API_URL`               | `http://localhost:4181`        | API URL used by the browser (client build arg) |

API only (`api/.env`, override in `api/.env.local`): `DATABASE_URL`, `API_TOKEN_TTL` (ISO 8601 duration, default `PT12H`), `MAILER_FROM`.
Client only: `NEXT_PUBLIC_API_URL` (build time). `NEXT_OUTPUT=export npm run build` produces a static site in `client/out/` (e.g. for Cloudflare Pages).

</details>

## Notes

- Payments are not processed by Prospekt: an invoice can carry a link created in any payment provider's dashboard.

## Team & credits

Built by a team of NFactory students for [needforschool](https://github.com/needforschool):

- [Antoine Kingue](https://github.com/AntoineKM) — project setup, Docker/CI, API configuration
- Théo Dos Santos — sidebar, dashboard, users, quotes, invoices and history screens, animations
- [Maxime Carville](https://github.com/MaximeCarville) — invoice, history and payment endpoints
- Guillaume Merat — API structure, first entities and routes
- [Younès Bessa](https://github.com/YounesBessa) — landing, sign-in, sign-up, add user and notes screens; 2026 rework

Original repositories: [needforschool/prospekt-client](https://github.com/needforschool/prospekt-client) and [needforschool/prospekt-api](https://github.com/needforschool/prospekt-api) (both histories are preserved in this repository). The client started from the onRuntime `next-boilerplate`; icons by [Remix Icon](https://remixicon.com/).
