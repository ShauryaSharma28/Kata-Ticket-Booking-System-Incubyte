# Test report

Run on 12 December 2026, on Windows 11 with Node 24.22 and PostgreSQL 17, from the `main` branch after PR #7.
The raw output of both runs, including the per-file coverage tables, is in [`test-output/`](test-output/).

| Suite | Test files | Tests | Passed | Failed | Statements | Branches | Functions | Lines |
|---|---|---|---|---|---|---|---|---|
| Backend (Vitest + Supertest, real PostgreSQL) | 25 | 157 | 157 | 0 | 98.67% | 94.89% | 99.03% | 98.64% |
| Frontend (Vitest + React Testing Library) | 20 | 101 | 101 | 0 | 88.33% | 84.74% | 86.25% | 89.00% |
| **Total** | **45** | **258** | **258** | **0** | | | | |

## How to reproduce

```bash
# Backend: needs the test database from backend/.env.test (see the README)
cd backend
npm test                 # all tests
npm run test:coverage    # with coverage

# Frontend: no server or database needed (the API is mocked)
cd frontend
npm test
npm run test:coverage
```

## What is tested

### Backend

**Unit tests** check the services with in-memory fakes and a fixed clock, so the business rules are tested on their own.
**Integration tests** send real HTTP requests through Express to a real PostgreSQL test database, which is emptied before each test.

| Area | Files (tests) | What they prove |
|---|---|---|
| Auth | `auth` (11), `authService.register` (5), `authService.login` (4), `authMiddleware` (8), `seedAdmin` (2) | Registration and login, duplicate email, wrong password, password hashing, a `role` in the body is ignored, missing, invalid and expired tokens, admin-only routes return 403, the admin seed |
| Events | `events.create` (16), `events.read` (5), `events.update-delete` (12), `events.addSeats` (8), `eventService.*` (19) | Admin-only create, update, delete and add seats; a duplicate code is rejected (409); invalid fields give 400 with a message per field; past dates are rejected; only upcoming events are listed; an event with bookings can't be deleted; add seats validates the number and refuses events that have started |
| Search | `events.search` (14), `eventService.search` (1) | Filter by name, venue, category, date range and price range, alone and combined; invalid ranges are rejected |
| Booking | `bookings.book` (14), `bookingService.book` (8) | Tickets must be a whole number of at least 1 (zero, negative, fractional and text are rejected); no more than the seats left; sold-out and started events are refused; total = price × tickets; the price is stored at booking time; seats are unchanged after a rejected request |
| Cancel | `bookings.cancel` (7), `bookingService.cancel` (7) | Owner only, never twice, only before the event starts; seats are returned; the booking record is kept as `cancelled` |
| My bookings | `bookings.me` (4), `bookingService.listMine` (1) | Users see only their own bookings, with event details |
| Platform | `errorHandler` (3), `config` (4), `cors` (3), `health` (2) | Error format, required settings, allowed origins only, health check |

**Concurrency** (run against real PostgreSQL, because an in-memory fake can't show a race):

- `lets only one of two simultaneous 4-ticket requests succeed when 5 seats remain`: the example from the brief.
- `never oversells when many users race for the last seats`: seats never go below zero and the bookings match the seats taken.
- `applies every addition when several arrive at the same time (atomic increment)`: no seat addition is lost.
- `reports "already cancelled" when a simultaneous request cancelled it first`: two cancellations can't both return seats.

These pass because the database does the check and the change in one step: a booking only takes seats `WHERE seatsAvailable >= tickets`, inside a transaction, and a cancel only applies `WHERE status = 'confirmed'`.

### Frontend

| Area | Files (tests) | What they prove |
|---|---|---|
| Sign-in | `LoginPage` (4), `RegisterPage` (3), `AuthContext` (4), `guards` (4), `errors` (5) | Forms, server error messages, field errors, the session is kept, protected and admin-only routes, safe redirects |
| Discover | `DiscoverPage` (13), `EventCard` (7) | Events load, search and filters (kept in the URL), empty and error states, a Book button on every card that is disabled when sold out or started, booking from the list |
| Booking | `EventDetailsPage` (7), `BookingConfirmationPage` (2), `money` (4), `availability` (4) | Quantity limits, the live total, sold-out and started events, a failed booking refreshes the seats, the confirmation ticket |
| My Bookings | `MyBookingsPage` (7), `bookingGroups` (2), `ConfirmDialog` (4) | Upcoming, past and cancelled tabs; cancel after confirmation; keep booking; failed cancel; empty and error states |
| Admin | `AdminEventsPage` (7), `CreateEventPage` (5), `EditEventPage` (3), `eventForm` (6), `TextField` (1) | The events list with totals, add seats, delete and delete refused, create and edit with the API's messages per field, duplicate code, seats never sent in an update, number fields ignore the scroll wheel |
| Routing | `App` (9) | Routes, the login redirect, the Admin link shown only to admins, regular users kept out of admin pages |

## Known gaps

- The small files in `frontend/src/api/` (`authApi`, `bookingsApi`, `eventsApi`, `client`) are mocked in the page tests, so their own coverage is low. The axios interceptors in `client.ts` (attach the token, handle an expired session) are checked in the browser but have no automated test.
- There are no end-to-end browser tests (for example Playwright). The main flows were checked by hand in the browser after each slice, on desktop and mobile sizes.
