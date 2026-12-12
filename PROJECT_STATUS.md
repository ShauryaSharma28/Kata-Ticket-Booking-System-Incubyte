# Project Status: EVENTRA

_Last updated: 2026-12-12 (after Phase 3)_

## Current phase
**Phase 5 (Submission material): in progress.** Test report, screenshots and a draft of "My AI Usage" are in the README; the chat history goes into `prompts/` last.

**Phase 4 (Frontend): done.** All four slices are complete: design system, login and register, landing page, event discovery with search and filters (with a Book button on every card), event details with booking, booking confirmation, My Bookings with cancellation, and the admin pages (manage events, create, edit, delete, add seats).

## Roadmap
| Phase | Scope | Status |
|---|---|---|
| 0 | Repo, backend scaffold, tooling, PostgreSQL, health check | ✅ Done |
| 1 | Register, login, JWT guard, admin guard, admin seed | ✅ Done |
| 2 | Events: create, list upcoming, get by id, search/filter, update, delete, add seats | ✅ Done |
| 3 | Bookings: book, my bookings, cancel (transactions, no overselling) | ✅ Done |
| 4 | Frontend: React + Tailwind SPA, customer and admin pages | ✅ Done |
| 5 | Swagger/OpenAPI docs, README screenshots, test report, My AI Usage, prompts/ | Pending |
| 6 | Optional: deployment, refresh tokens, digital tickets/QR, analytics | Pending |

## Mandatory requirements (from the assessment PDF)
| Requirement | Status | Evidence |
|---|---|---|
| Backend in Node/TS + real database (PostgreSQL) | ✅ | `backend/`, Prisma migrations |
| `POST /api/auth/register` | ✅ | `tests/integration/auth.test.ts` |
| `POST /api/auth/login` | ✅ | `tests/integration/auth.test.ts` |
| Token-based auth (JWT) protecting endpoints | ✅ | `tests/unit/authMiddleware.test.ts` |
| Admin-only access control | ✅ | `requireAdmin` tests; 403 tests on every admin event route |
| `POST/GET/PUT/DELETE /api/events`, `GET /api/events/search` | ✅ | `tests/integration/events.*.test.ts` |
| Unique event code rule (create and update) | ✅ | `events.create` / `events.update-delete` 409 tests, DB `UNIQUE` |
| `POST /api/events/:id/book`: ticket-count rules, no past events | ✅ | `bookings.book.test.ts`, `bookingService.book.test.ts` |
| Booking record with price snapshot, total, timestamp and status | ✅ | Booking model; price-snapshot test |
| No overselling under concurrency | ✅ | Two concurrency tests (2×4 tickets on 5 seats; 10×1 on 5) |
| `GET /api/bookings/me` | ✅ | `bookings.me.test.ts` |
| `POST /api/bookings/:id/cancel`: owner only, before start, once, seats returned | ✅ | `bookings.cancel.test.ts`, incl. double-cancel race |
| `POST /api/events/:id/add-seats` (admin) | ✅ | `events.addSeats.test.ts`, incl. 10 concurrent additions |
| React + Tailwind SPA with all listed screens | ✅ | Register, login, landing, discover (search, filters, Book on each card), event details and booking, confirmation, My Bookings with cancel (`frontend/src/pages`); admin: manage events, create, edit, delete, add seats (`frontend/src/pages/admin`) |
| README with setup, screenshots, My AI Usage | 🟡 Partial | `README.md` |
| Test report | ❌ | Phase 5 |
| `prompts/` with raw AI chat exports | ❌ | Export at the end; keep every session |

## Tests
- **Backend: 157 written, 157 passing, 0 failing** (`cd backend && npm test`)
- **Frontend: 101 written, 101 passing, 0 failing** (`cd frontend && npm test`): API error helpers, auth context, login and register, route guards, money and availability rules, event card (incl. Book button, disabled when sold out or started), discover (incl. booking from the list) (search, filters, URL state, empty, error), event details (stepper, booking, sold out, started, failed booking), confirmation, booking grouping, confirm dialog, My Bookings (tabs, cancel, keep, failed cancel, empty, error), admin event form conversions, admin events list (add seats, delete, delete refused, empty, error), create event (field errors, duplicate code, live preview), edit event (prefilled, seats via Add seats, not found), number fields ignore the scroll wheel, app routing (incl. admin link and admin-only routes)
- Line coverage **98.6%** (`npm run test:coverage`)
- Auth: service (unit), endpoints (integration), middleware, error handler, config, admin seed
- Events: service rules (unit, fixed clock), create / read / search / update-delete / add-seats (integration, real test DB)
- Bookings: service rules (unit), book / my bookings / cancel (integration), concurrency (overselling and double cancel)

## Known bugs
None known.

## Known limitations
- Access tokens only (1 day); no refresh tokens or logout invalidation yet.
- Events with bookings can never be deleted (by design, to keep history); there is no "archive" option yet.
- `authenticate` trusts the token's role until it expires; a demoted or deleted user keeps access until then.

## Next steps
1. Deployment (optional in the brief): configuration and guide are ready (`render.yaml`, `frontend/vercel.json`, `DEPLOYMENT.md`, rehearsed locally in production mode). Waiting on the Neon, Render and Vercel accounts, then add the live link here, in the README and in the repo's Website field.
2. Phase 5: finish "My AI Usage" in your own words; add the redacted chat transcript to `prompts/` at the very end. Done: test report (`docs/TEST_REPORT.md`), screenshots (`docs/screenshots/`). Swagger/OpenAPI is not required by the brief and is skipped; the README documents every endpoint.
