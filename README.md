# EVENTRA: Event Ticket Booking System

_Your Events. Your Experiences. One Destination._

A full-stack event ticket booking app built test-first for the Incubyte TDD kata.
Users browse and search upcoming events, book tickets and cancel bookings; admins manage events and seats.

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

**258 tests, all passing** (run on 12 December 2026). The full report, with what each test file covers, is in [docs/TEST_REPORT.md](docs/TEST_REPORT.md), and the raw output is in [docs/test-output/](docs/test-output/).

| Suite | Tests | Passed | Line coverage | Branch coverage |
|---|---|---|---|---|
| Backend: Vitest + Supertest against a real PostgreSQL test database | 157 | 157 | 98.6% | 94.9% |
| Frontend: Vitest + React Testing Library | 101 | 101 | 89.0% | 84.7% |

The tests include the concurrency cases from the brief, run against real PostgreSQL: two users asking for 4 tickets each when 5 seats remain (only one succeeds), many users racing for the last seats (never oversold), simultaneous seat additions, and simultaneous cancellations.

Every feature was built test first: a `test:` commit with failing tests, then a `feat:` commit that makes them pass. `git log --oneline` shows the pairs.

## Screenshots

Taken from the app running locally with the demo data (`npm run db:seed:demo`).

| | |
|---|---|
| <img src="docs/screenshots/01-landing.png" alt="Landing page for visitors" width="420"><br>Landing page for visitors | <img src="docs/screenshots/02-login.png" alt="Login" width="420"><br>Login |
| <img src="docs/screenshots/03-discover.png" alt="Discover: featured event, search and categories" width="420"><br>Discover: featured event, search and categories | <img src="docs/screenshots/04-search-and-filters.png" alt="Search and filters (category, venue, dates, price)" width="420"><br>Search and filters (category, venue, dates, price) |
| <img src="docs/screenshots/05-event-details.png" alt="Event details with the booking panel" width="420"><br>Event details with the booking panel | <img src="docs/screenshots/06-book-from-event-list.png" alt="Booking straight from an event card" width="420"><br>Booking straight from an event card |
| <img src="docs/screenshots/07-booking-confirmation.png" alt="Booking confirmation ticket" width="420"><br>Booking confirmation ticket | <img src="docs/screenshots/08-my-bookings.png" alt="My Bookings: upcoming, past and cancelled" width="420"><br>My Bookings: upcoming, past and cancelled |
| <img src="docs/screenshots/09-cancel-confirmation.png" alt="Cancelling asks for confirmation first" width="420"><br>Cancelling asks for confirmation first | <img src="docs/screenshots/10-admin-events.png" alt="Admin: manage events" width="420"><br>Admin: manage events |
| <img src="docs/screenshots/11-admin-edit-event.png" alt="Admin: edit an event, with a live preview" width="420"><br>Admin: edit an event, with a live preview | <img src="docs/screenshots/12-admin-add-seats.png" alt="Admin: add seats" width="420"><br>Admin: add seats |
| <img src="docs/screenshots/13-mobile-discover.png" alt="Mobile: discover" width="420"><br>Mobile: discover | <img src="docs/screenshots/14-mobile-my-bookings.png" alt="Mobile: my bookings" width="420"><br>Mobile: my bookings |

## My AI Usage

> AI agents like Claude and ChatGPT were used in making this project. Claude was used to structure, design as well as help me with the TDD testing which made my work far easier and ChatGPT was used to frame my sentences in a better format and to make sure I don't miss any particular detail to mention.

### Tools used
- **Claude Code** (Anthropic, Claude Opus model), in the Claude desktop app with access to this repository, a terminal and a built-in browser. Used for planning, code, tests, browser checks, Git and documentation.
- **ChatGPT** (OpenAI), used only for this "My AI Usage" section: to check I hadn't missed anything and to help me word my reflection.

### How I used it
- **Planning:** I gave Claude the assessment PDF and my own instructions file ([CLAUDE.md](CLAUDE.md)), which sets the rules: strict red-green-refactor TDD, no fabricated test results, explain everything so I can defend it in the interview, and ask before anything destructive. Claude extracted the requirements and proposed the architecture, database schema, API design and a phased plan, which I reviewed before any code was written.
- **Decisions I made:** keep Node.js and TypeScript for both backend and frontend (the PDF allowed Python too); keep the rule that events with bookings can't be deleted; treat deployment as optional and finish the required features first. When I asked Claude to check our work against the PDF, it found a missing requirement (a Book button on every event card) and we added it.
- **Writing code and tests:** Claude wrote most of the code and tests, one feature at a time: failing tests first, then the implementation, then a refactor. It ran the tests itself and showed me the real output at each step.
- **Checking the UI:** Claude used a browser to try each feature in the running app (booking, cancelling, admin forms, mobile layouts). This found real bugs that the tests had missed, for example number fields changing when the page was scrolled, and each was fixed with a new test first.
- **Git and documentation:** Claude wrote the commit messages, opened the pull requests and kept the README and [PROJECT_STATUS.md](PROJECT_STATUS.md) up to date. Every commit made in Claude Code has a `Co-Authored-By: Claude` trailer, and the full chat history of both tools is in [prompts/](prompts/). One commit, `9cd2b6a` ("Revise reflection on AI usage in development"), was made on GitHub with text written with ChatGPT's help and has no co-author trailer; I note it here instead of rewriting history.

### How I checked the AI's work
- Nothing was accepted on the AI's word: every step had to pass the test suite, and the business rules (seat limits, cancellation rules, admin-only actions, no overselling) are covered by tests against a real database.
- I asked Claude to explain each part in simple terms and to justify any feature not asked for in the PDF. [Add how you reviewed the code yourself: which parts you read, what you questioned or changed.]

### Reflection
Working on EVENTRA with AI was quite a learning experience for me. It made the development process a lot faster, especially when it came to setting up the project, writing code and creating tests. Instead of having to figure out every single thing from scratch, I could use AI to get started and then work through each part of the project step by step.
But I also realised pretty quickly that using AI isn't as simple as just giving it instructions and accepting whatever it produces. There were times when I had to explain things again, ask it to make changes or get it to check whether something was actually working as expected. I learned that I still need to understand what I'm building instead of blindly relying on the code it generates.
One thing I found helpful was the test-driven approach. Writing tests before implementing features helped me catch mistakes early and understand what each feature was supposed to do. I also realised that passing tests doesn't always mean everything is perfect. Testing the application in the browser helped uncover a few issues that weren't caught by automated tests.
While working on this project, I also got a better understanding of how the frontend, backend and database work together. Concepts like API integration, authentication, database transactions and handling multiple users booking tickets at the same time became much clearer as I worked through them.
Overall, I would say AI made the process easier and saved me a lot of time, but it also taught me that I can't depend on it for everything. I still need to question the output, understand the code and make sure things work the way they're supposed to. If there's one thing I'll take away from this project, it's that AI can be a great tool for development, but knowing what you're doing with it matters just as much.
