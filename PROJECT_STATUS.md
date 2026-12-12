# Project Status: EVENTRA

_Last updated: 2026-12-12 (after Phase 2)_

## Current phase
**Phase 2 (Events): complete.** Next: Phase 3, Bookings.

## Roadmap
| Phase | Scope | Status |
|---|---|---|
| 0 | Repo, backend scaffold, tooling, PostgreSQL, health check | ✅ Done |
| 1 | Register, login, JWT guard, admin guard, admin seed | ✅ Done |
| 2 | Events: create, list upcoming, get by id, search/filter, update, delete, add seats | ✅ Done |
| 3 | Bookings: book, my bookings, cancel (transactions, no overselling) | ⏳ Next |
| 4 | Frontend: React + Tailwind SPA, customer and admin pages | Pending |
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
| Booking, ticket-count rules, no past events | ❌ | Phase 3 |
| Booking record with price snapshot and status | ❌ | Phase 3 |
| Cancellation rules (owner only, before start, once) | ❌ | Phase 3 |
| `POST /api/events/:id/add-seats` (admin) | ✅ | `events.addSeats.test.ts`, incl. 10 concurrent additions |
| React + Tailwind SPA with all listed screens | ❌ | Phase 4 |
| README with setup, screenshots, My AI Usage | 🟡 Partial | `README.md` |
| Test report | ❌ | Phase 5 |
| `prompts/` with raw AI chat exports | ❌ | Export at the end; keep every session |

## Tests
- **104 written, 104 passing, 0 failing** (`cd backend && npm test`)
- Line coverage **98.6%** (`npm run test:coverage`)
- Auth: service (unit), endpoints (integration), middleware, error handler, config, admin seed
- Events: service rules (unit, fixed clock), create / read / search / update-delete / add-seats (integration, real test DB)

## Known bugs
None known.

## Known limitations
- Access tokens only (1 day); no refresh tokens or logout invalidation yet.
- Deleting an event is not yet blocked when it has bookings; Phase 3 adds that rule.
- `authenticate` trusts the token's role until it expires; a demoted or deleted user keeps access until then.

## Next steps
1. Phase 3: Booking model; TDD booking (ticket rules, price snapshot, no past events), my bookings, cancellation.
2. Concurrency test: two users booking the last seats at the same time must not oversell.
3. Decide what deleting an event with bookings does (proposal: refuse with 409).
