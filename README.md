# Prospekt – client

Front-end of **Prospekt**, a small CRM / prospect-management dashboard built as a **school team project** (December 2022 – February 2023).
This repository is a fork of [`needforschool/prospekt-client`](https://github.com/needforschool/prospekt-client), where four students worked on the client; a separate backend API was developed alongside it (not included here).

The app lets a salesperson manage customers, quotes, invoices and follow-up notes, and gives customers a read-only view of their own invoices and history. It is a **desktop UI prototype**: most screens display static mock data, and authentication is simulated with a cookie.

## My contributions

I (Younès Bessa, [@YounesBessa](https://github.com/YounesBessa)) authored about 30 of the 87 commits. My work:

- **Project setup** – removed the boilerplate's theme system (dark theme, theme types/services) so the team could start from a clean base.
- **Landing page** (`src/screens/Home`) – Prospekt logo, "Sign in" call-to-action and the floating logo animation; added the logo asset.
- **Shared `Button` component** (`src/components/Layout/Button`).
- **Sign-up screen** (`src/screens/SignUp`, `/signup`) – individual / company choice, SIRET and VAT fields, name, email, phone and password.
- **Sign-in screen** (`src/screens/SignIn`, `/signin`).
- **Add user screen** (`src/screens/AddUser`, `/add-user`) – user creation form for salespeople next to a history panel, plus several styling iterations.
- **Notes screen** (`src/screens/Notes`, `/notes`) – notes history table and the "Add notes" form (user, category such as *Outgoing call* / *Email sent*, description).
- Reviewed and merged pull requests #17–#20 (landing, sign-in, sign-up, responsive sign-in).

Other team members built the sidebar, dashboard, users, quotes, invoices, history and thanks screens, the cookie-based role switch, page animations and the CI workflow.

## Features

- Landing page and sign-in / sign-up screens (sign-up and sign-in are responsive).
- Two simulated roles, chosen on the sign-in page with **"Log as Sales"** or **"Log as Customer"** (stored in a `role` cookie for 3 days; the login form itself is not connected to any backend):
  - **Sales** – dashboard, add user, users, history, quotes, invoices, notes.
  - **Customer** – dashboard, history, invoices, notes.
- Dashboard with summary cards (quotes, invoices, users, history).
- Users list, history of actions, invoices list (with payment status and placeholder "Stripe" links) and a "payment successful" thanks page.
- Quotes screen with a "New quote" form where product rows can be added dynamically.
- Notes screen that loads the user list for its dropdown from the API (`GET /users`); the History screen calls `GET /invoices` but only logs the result.
- Sidebar navigation with active-route highlighting and a logout link.

## Tech stack

- [Next.js 13](https://nextjs.org/) (pages router) + React 18 + TypeScript
- [styled-components](https://styled-components.com/) 5
- axios, next-seo, Remix Icon
- ESLint + Prettier, GitHub Actions (lint + build), Dockerfile
- Bootstrapped from the onRuntime `next-boilerplate`

## Project structure

```
src/
  pages/        Next.js routes (thin wrappers around screens)
  screens/      One folder per page: Home, SignIn, SignUp, Dashboard, AddUser,
                Users, History, Quotes, Invoices, Notes, Thanks
  components/   Sidebar, Head (SEO), Layout (Button, Link, GlobalStyle, MainContainer)
  constants/    App name/URL and API base URL
  services/     styled-components theme
public/static/  Logo, icons, favicons
```

## Environment variables

Copy `.env.example` to `.env.local` if your API does not run on the default URL.

| Variable              | Default                 | Used by                         |
| --------------------- | ----------------------- | ------------------------------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Notes (`/users`), History (`/invoices`) |

## Getting started

Requirements: Node.js 16+ and Yarn 1.

```bash
yarn install --frozen-lockfile
yarn dev          # http://localhost:3000
```

Other scripts:

```bash
yarn build && yarn start   # production build
yarn lint
yarn docker:build && yarn docker:run
```

Open `/signin` and click **Log as Sales** (or **Log as Customer**) to enter the dashboard.

## Limitations

- The backend API is not part of this repository. Without it, the Notes user dropdown stays empty and the History request fails silently (logged to the console); everything else works because it uses static data.
- Authentication is simulated: the email/password forms (sign-in, sign-up, add user, notes, quotes) do not submit anywhere.
- Most tables (dashboard, users, quotes, invoices, history) are hard-coded mock data; "Stripe" links are placeholders.
- The dashboard screens are designed for desktop; only the landing, sign-in and sign-up pages are responsive.
- The "remove row" button of the quote form is hidden (not implemented).
