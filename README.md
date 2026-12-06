# Expense Tracker

![CI](https://github.com/mohithvishnumolakala/expense-tracker/actions/workflows/ci.yml/badge.svg)

A full-stack personal expense tracker. Users register, log expenses by category, filter them by date and category, set a monthly budget and see where their money goes on a dashboard with charts. The REST API is covered by Jest + Supertest tests and the UI by Playwright end-to-end tests.

## Demo

![Expense Tracker demo](docs/demo.gif)

▶️ [Watch the full demo video (WebM)](docs/demo.webm): login, dashboard, an over-budget month, filtering, adding an expense, settings.

| Dashboard (under budget) | Over-budget month |
|---|---|
| ![Dashboard](docs/screenshots/02-dashboard.png) | ![Over budget warning](docs/screenshots/03-dashboard-over-budget.png) |
| **Expenses list** | **Filtered by category** |
| ![Expenses](docs/screenshots/04-expenses.png) | ![Filtered](docs/screenshots/05-expenses-filtered.png) |
| **Add expense** | **Settings: budget and currency (USD / INR)** |
| ![Add expense](docs/screenshots/06-add-expense.png) | ![Settings](docs/screenshots/07-settings.png) |
| **Login** | **Mobile view** |
| ![Login](docs/screenshots/01-login.png) | <img src="docs/screenshots/08-mobile-dashboard.png" width="260" alt="Mobile dashboard"> |

## Features

- Register, log in and log out with JWT authentication (passwords hashed with bcrypt)
- Create, edit and delete expenses (amount, category, date, note)
- Filter expenses by date range and category, with a running total
- Monthly budget with an over-budget warning
- Display currency per user: US Dollar ($) or Indian Rupee (₹, with Indian digit grouping like ₹1,50,000.00), chosen in Settings
- Dashboard: month total, remaining budget, category pie chart, 6-month bar chart, category breakdown
- Input validation on the server with per-field error messages
- Each user only ever sees their own data

## Tech stack

| Layer | Technology |
|-------|-----------|
| Client | React 18, Vite 6, React Router 6, Recharts, plain CSS |
| Server | Node.js, Express 5, JWT (jsonwebtoken), bcryptjs |
| Database | Knex query builder, SQLite (dev/test), PostgreSQL (production) |
| Testing | Jest + Supertest (API), Playwright with Page Object Model (E2E, Chromium) |
| CI | GitHub Actions |

## Architecture

```mermaid
flowchart LR
  Browser["React SPA (Vite :5173)"] -- "/api (proxy)" --> API["Express API (:5000)"]
  API --> MW["requireAuth + validators"]
  MW --> Ctrl["Controllers"]
  Ctrl --> Knex["Knex"]
  Knex --> SQLite[("SQLite (dev/test)")]
  Knex --> PG[("PostgreSQL (prod)")]
```

Request flow: route -> auth middleware -> validator -> controller -> Knex -> JSON response. Errors are thrown as `HttpError` and turned into JSON by a single error handler.

## Folder structure

```
expense-tracker/
├── client/               React app
│   └── src/
│       ├── api/          fetch wrappers per resource
│       ├── components/   reusable UI (forms, tables, charts)
│       ├── context/      AuthContext (token + user)
│       ├── pages/        Login, Register, Dashboard, Expenses, Settings
│       └── utils/        date and currency helpers
├── server/
│   ├── src/
│   │   ├── controllers/  request handlers
│   │   ├── routes/       URL -> controller mapping
│   │   ├── validators/   input validation
│   │   ├── middleware/   auth, error handling
│   │   ├── db/           knex, migrations, seeds, reset
│   │   └── utils/        money (cents), dates, token, HttpError
│   └── tests/            Jest + Supertest
├── e2e/                  Playwright tests
│   ├── pages/            page objects
│   ├── tests/            UI and API specs
│   └── fixtures/ utils/
├── .github/workflows/    CI
└── SPEC.md               build specification
```

## Setup

Prerequisites: Node.js 22+ and npm. No external database is needed locally.

```bash
npm install                 # root tooling (concurrently)
npm run install:all         # server, client and e2e dependencies
cp server/.env.example server/.env     # Windows: copy server\.env.example server\.env
npm run db:reset            # creates server/data/dev.sqlite3 with seed data
```

### Using PostgreSQL

Set these in `server/.env` (or your host's environment) and start the server with `NODE_ENV=production`:

```
NODE_ENV=production
DATABASE_URL=postgres://user:password@host:5432/dbname
DATABASE_SSL=true
JWT_SECRET=<long random string>
CLIENT_ORIGIN=https://your-frontend.example
```

Migrations run automatically on start. Run `npm run db:seed --prefix server` if you want the demo user. Build the client with `npm run build` and host `client/dist` on a static host that proxies `/api` to the server. The server refuses to start in production without `JWT_SECRET`.

## Running

```bash
npm run dev      # API on :5000 and client on :5173
```

Open http://localhost:5173.

## Testing

```bash
npm run test:server                       # Jest + Supertest, in-memory SQLite (45 tests)
npm run install:browsers --prefix e2e     # first time only
npm run test:e2e                          # Playwright (40 tests); starts both servers itself
npm run report --prefix e2e               # open the HTML report
```

Stop `npm run dev` before running the E2E tests. They use a separate SQLite file and a test-only `POST /api/test/reset` route, which exists only when `E2E=true` or `NODE_ENV=test`.

## API reference

All routes are under `/api`. Auth means `Authorization: Bearer <token>`.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | no | Health check |
| POST | `/auth/register` | no | Create account, returns token and user |
| POST | `/auth/login` | no | Log in, returns token and user |
| GET | `/auth/me` | yes | Current user |
| GET | `/categories` | yes | List categories |
| GET | `/expenses` | yes | List expenses; optional `from`, `to`, `categoryId`; returns `expenses`, `count`, `total` |
| GET | `/expenses/:id` | yes | One expense |
| POST | `/expenses` | yes | Create expense |
| PUT | `/expenses/:id` | yes | Replace expense |
| DELETE | `/expenses/:id` | yes | Delete expense (204) |
| GET | `/budget` | yes | Get monthly budget (or null) |
| PUT | `/budget` | yes | Set or clear (null) monthly budget |
| PUT | `/auth/me/currency` | yes | Set display currency (`USD` or `INR`) |
| GET | `/summary?month=YYYY-MM` | yes | Dashboard totals, per-category and 6-month data |
| POST | `/test/reset` | no | Reset DB (test mode only) |

Errors are JSON: `{ "error": "message", "details": [{ "field", "message" }] }` with status 400, 401, 404, 409 or 500.

## Demo credentials

`demo@example.com` / `Demo@123` (seeded with sample expenses, fictional data only).

## Design decisions

- Money is stored as integer cents and converted only in `server/src/utils/money.js`, avoiding floating-point errors.
- Dates are `YYYY-MM-DD` strings, so SQLite and PostgreSQL behave the same and string comparison orders them correctly.
- Knex lets the same code and migrations run on SQLite locally and PostgreSQL in production.
- The JWT is kept in localStorage for simplicity. This is exposed to XSS; httpOnly cookies would be safer but need CSRF handling.

## What I built / learned

- Built a full-stack expense tracker with React, Express and Knex, with JWT auth, CRUD, filtering, budgets and a charts dashboard.
- Designed a REST API with consistent validation and error responses, and per-user data isolation.
- Stored money as integer cents and dates as ISO strings to avoid precision and timezone bugs; ran the same migrations on SQLite and PostgreSQL.
- Wrote 45 Jest + Supertest API tests against in-memory SQLite and 40 Playwright tests using the Page Object Model, bringing my QA and automation background into development.
- Set up GitHub Actions CI and a guarded test-only reset endpoint for deterministic E2E runs.
- Learned how auth, routing, state and the database fit together end to end, including the security trade-offs of token storage.
