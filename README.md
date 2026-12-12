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
npm run dev                 # http://localhost:4000/api/health
npm test                    # run the test suite
npm run test:coverage       # test suite with coverage report
```

### Frontend
_Coming soon._

## API endpoints
_Documented as they are implemented._

## Test report
_To be added._

## Screenshots
_To be added._

## My AI Usage
_To be completed. This project is built with Claude Code (Anthropic). Every commit where AI helped carries a `Co-Authored-By` trailer, and the raw chat history is in `prompts/`._
