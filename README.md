# Event Ticket Booking System

A full-stack event ticket booking app built test-first for the Incubyte TDD kata.
Users browse and search upcoming events, book tickets and cancel bookings; admins manage events and seats.

> 🚧 Work in progress. This README grows as features land.

## Tech stack

| Layer | Choice |
|---|---|
| Backend | Node.js, TypeScript, Express 5 |
| Database | PostgreSQL 17 via Prisma ORM |
| Auth | JWT (token-based) |
| Backend tests | Vitest + Supertest |
| Frontend | React, TypeScript, Tailwind CSS (Vite) |

## Project structure

```
backend/    REST API (src/, tests/, prisma/)
frontend/   React single-page app (coming soon)
prompts/    Raw AI chat history (required by the kata)
```

## Running locally

### Prerequisites
- Node.js 20+ and npm
- PostgreSQL running on `localhost:5432`

### Backend
```bash
cd backend
npm install
cp .env.example .env        # set your Postgres password and a JWT secret
cp .env.example .env.test   # point DATABASE_URL at ticket_booking_test
npx prisma migrate dev      # create tables in the dev database
npm run db:seed             # create the admin account (ADMIN_* in .env)
npm run dev                 # http://localhost:4000/api/health
npm test                    # run the test suite
npm run test:coverage       # test suite with coverage report
npm run typecheck           # type-check source and tests
```

### Frontend
_Coming soon._

## API endpoints

All responses are JSON. Errors look like `{ "message": "...", "details"?: [...] }`.
Protected routes need an `Authorization: Bearer <token>` header.

### Auth

| Method | Path | Auth | Body | Success |
|---|---|---|---|---|
| POST | `/api/auth/register` | – | `{ name, email, password }` (password 8–72 chars) | `201 { user, token }` |
| POST | `/api/auth/login` | – | `{ email, password }` | `200 { user, token }` |

- Registration always creates a `USER`; a `role` in the body is ignored. Admins are created with `npm run db:seed`.
- Errors: `400` invalid input (with per-field `details`), `401` wrong credentials, `409` email already registered.
- Tokens are HS256 JWTs carrying the user id (`sub`) and `role`, valid for `JWT_EXPIRES_IN` (default 1 day).

| Status | Meaning across the API |
|---|---|
| 400 | Invalid input or malformed JSON |
| 401 | Missing, invalid or expired token |
| 403 | Logged in but not allowed (e.g. not an admin) |
| 404 | Resource or route not found |
| 409 | Conflicts with existing data (duplicate email/event code) |

_Events and bookings endpoints are added in the next phases._

## Test report
_To be added._

## Screenshots
_To be added._

## My AI Usage
_To be completed. This project is built with Claude Code (Anthropic). Every commit where AI helped carries a `Co-Authored-By` trailer, and the raw chat history is in `prompts/`._
