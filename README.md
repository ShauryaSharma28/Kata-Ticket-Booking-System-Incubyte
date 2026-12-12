# EVENTRA: Event Ticket Booking System

_Your Events. Your Experiences. One Destination._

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
| Frontend | React 19, TypeScript, Tailwind CSS 4, React Router, Axios (Vite) |
| Frontend tests | Vitest + React Testing Library |

## Project structure

```
backend/    REST API (src/, tests/, prisma/)
frontend/   React single-page app (src/pages, src/components, src/api, src/lib)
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
npm run db:seed:demo        # optional: 13 demo events with photos (dev only)
npm run dev                 # http://localhost:4000/api/health
npm test                    # run the test suite
npm run test:coverage       # test suite with coverage report
npm run typecheck           # type-check source and tests
```

### Frontend
Start the backend first; in development Vite forwards `/api` to it on port 4000.
```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
npm test                    # run the test suite
npm run typecheck           # type-check
npm run build               # production build in dist/
```
In production, set `VITE_API_URL` to the deployed API's `/api` URL.

### What the frontend does
- **Landing page** for visitors, and **Discover** once logged in: featured event, search by name, category pills, and filters for venue, dates and price. Filters are kept in the URL.
- **Event details** with a booking panel: the quantity stepper stops at the seats left, the total updates live, and sold-out or started events explain why they can't be booked.
- **Booking confirmation** shown as a ticket with a booking reference.
- **My Bookings** with Upcoming / Past / Cancelled tabs; upcoming bookings can be cancelled after a confirmation dialog.
- **Admin pages** (admins only; the nav shows an Admin link): a list of upcoming events with totals, **create** and **edit** forms with a live card preview and the API's validation messages next to each field, **add seats** in a dialog, and **delete** after a confirmation. Seats are never edited directly, only added, and an event that already has bookings can't be deleted, so booking history stays intact.
- Loading skeletons, empty states, error messages with retry, toasts, keyboard-accessible dialogs and tabs, responsive layouts, and reduced-motion support.
- The UI only explains the rules; the API enforces every one of them.

## Deployment

The API runs on Render, the database on Neon and the frontend on Vercel, all on free plans. The configuration is in the repo ([`render.yaml`](render.yaml), [`frontend/vercel.json`](frontend/vercel.json)), and [DEPLOYMENT.md](DEPLOYMENT.md) has the step-by-step guide.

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

### Events

All event routes need a logged-in user. 🔒 = admin only.

| Method | Path | Body / query | Success |
|---|---|---|---|
| GET | `/api/events` | – | `200` upcoming events, soonest first |
| GET | `/api/events/search` | `?name=&venue=&category=&from=&to=&minPrice=&maxPrice=` | `200` matching upcoming events |
| GET | `/api/events/:id` | – | `200` event |
| POST 🔒 | `/api/events` | `{ code, name, venue, category, dateTime, ticketPrice, seatsAvailable }` | `201` event |
| PUT 🔒 | `/api/events/:id` | any of `{ code, name, venue, category, dateTime, ticketPrice }` | `200` event |
| DELETE 🔒 | `/api/events/:id` | – | `204` |
| POST 🔒 | `/api/events/:id/add-seats` | `{ seats }` (whole number ≥ 1) | `200` event |

Event rules:
- **Codes are unique**, case-insensitive (stored upper-case). A duplicate on create or update returns `409` with `"An event with code X already exists"`. The database also has a `UNIQUE` constraint as a final guard.
- `category` is one of `concert`, `conference`, `sports`, `theatre`. `dateTime` is an ISO 8601 timestamp and must be in the future.
- `ticketPrice` ≥ 0 with at most 2 decimals (stored as `DECIMAL(10,2)`). `seatsAvailable` is a whole number ≥ 0, also enforced by a database `CHECK` constraint.
- Seats can't be set through `PUT`. They change only through add-seats (an atomic increment) and, from Phase 3, bookings and cancellations.
- Search: `name` and `venue` match part of the text, ignoring case. `from`/`to` accept `YYYY-MM-DD` (the whole day) or a timestamp. Ranges are inclusive. Past events are never returned.

### Bookings

All booking routes need a logged-in user (any role).

| Method | Path | Body | Success |
|---|---|---|---|
| POST | `/api/events/:id/book` | `{ "tickets": 2 }` | `201` booking |
| GET | `/api/bookings/me` | – | `200` the caller's bookings, newest first |
| POST | `/api/bookings/:id/cancel` | – | `200` the cancelled booking |

A booking looks like:
```json
{
  "id": "…", "userId": "…", "eventId": "…",
  "tickets": 2, "unitPrice": 25, "totalPrice": 50,
  "status": "confirmed", "bookedAt": "2027-01-01T10:00:00.000Z", "cancelledAt": null,
  "event": { "id": "…", "code": "ROCK-2027", "name": "Rock Night", "venue": "Arena One", "category": "concert", "dateTime": "…" }
}
```

Booking rules:
- `tickets` must be a whole number ≥ 1 (`400` otherwise). More tickets than seats left, or a sold-out event, gives `409`. Seats never change on a rejected request.
- Events that have already started can't be booked (`400`).
- `unitPrice` is a snapshot of the ticket price at booking time; `totalPrice` = unitPrice × tickets, calculated in whole cents so it's exact. Later price changes don't affect existing bookings.
- **No overselling:** seats are taken with a single conditional update (`… SET seatsAvailable = seatsAvailable - n WHERE seatsAvailable >= n`) inside a transaction with the booking insert. Of two simultaneous requests for the last seats, exactly one succeeds. Tests prove this, and also show a naive read-then-write version failing them.

Cancellation rules:
- Only the user who made the booking can cancel it (`403`), only before the event starts (`400`), and only once (`409`).
- Cancelling sets `status: "cancelled"` and `cancelledAt`, and returns the tickets to the event in the same transaction. The booking record is kept.
- Events with any bookings can't be deleted (`409`); the database's `ON DELETE RESTRICT` backs this up.

## Test report
_To be added._

## Screenshots
_To be added._

## My AI Usage
_To be completed. This project is built with Claude Code (Anthropic). Every commit where AI helped carries a `Co-Authored-By` trailer, and the raw chat history is in `prompts/`._
