# Project Status: EVENTRA

_Last updated: 2026-12-12_

## Current phase
**Phase 1 (Authentication): complete.** Next: Phase 2, Events.

## Roadmap
| Phase | Scope | Status |
|---|---|---|
| 0 | Repo, backend scaffold, tooling, PostgreSQL, health check | ✅ Done |
| 1 | Register, login, JWT guard, admin guard, admin seed | ✅ Done |
| 2 | Events: create, list upcoming, search/filter, update, delete (admin rules, unique code) | ⏳ Next |
| 3 | Bookings: book, add seats, my bookings, cancel (transactions, no overselling) | Pending |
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
| Admin-only access control | ✅ (middleware ready) | `requireAdmin` tests; applied to routes in Phase 2–3 |
| Events CRUD + search | ❌ | Phase 2 |
| Unique event code rule | ❌ | Phase 2 |
| Booking, ticket-count rules, no past events | ❌ | Phase 3 |
| Booking record with price snapshot and status | ❌ | Phase 3 |
| Cancellation rules (owner only, before start, once) | ❌ | Phase 3 |
| Add seats (admin) | ❌ | Phase 3 |
| React + Tailwind SPA with all listed screens | ❌ | Phase 4 |
| README with setup, screenshots, My AI Usage | 🟡 Partial | `README.md` |
| Test report | ❌ | Phase 5 |
| `prompts/` with raw AI chat exports | ❌ | Export at the end; keep every session |

## Tests
- **36 written, 36 passing, 0 failing** (`cd backend && npm test`)
- Line coverage **96%** (`npm run test:coverage`)
- Suites: AuthService register/login (unit), auth endpoints (integration, real test DB), auth middleware, error handler, config, admin seed

## Known bugs
None known.

## Known limitations
- Access tokens only (1 day); no refresh tokens or logout invalidation yet.
- `authenticate` trusts the token's role until it expires; a demoted or deleted user keeps access until then.

## Next steps
1. Phase 2: Event model and migration, then TDD each event endpoint.
2. Keep this file and the README updated after each phase.
