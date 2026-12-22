# StayEase — Hotel Reservation System

A hotel booking app built with React, TypeScript and Vite, backed by a small
serverless API on Vercel.

**Live demo:** https://hotel-reservation-system-rose.vercel.app/

Browse rooms with filters and pagination, open a room, pick a date range, and
book it. Every guest sees only their own reservations.

---

## Features

- Room catalogue with type and price filters, sorting and pagination
- Room detail page with amenities, availability and a live price breakdown
- Date-range picker that blocks past dates and keeps the exact dates you pick
- Sign up / sign in with a signed session token
- Dashboard with your own bookings and one-click cancellation
- Server-side booking rules: availability, date order, maximum stay, and
  double-booking protection
- Deep links work: `/rooms/7` and `/dashboard` load directly and survive a
  refresh (SPA rewrite in `vercel.json`)

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS + shadcn/ui primitives |
| State | Redux Toolkit (session) + TanStack Query (server state) |
| Forms | Formik + Yup |
| API | Vercel serverless functions (`/api`) |
| Data | Room catalogue in the repo; accounts and bookings in a JSONBin bin |
| Tests | `node:test` for the API rules |

## How it is put together

```
api/
  _data/rooms.js        Room catalogue (seed data, typed and versioned)
  _lib/http.js          JSON responses, body parsing, error mapping
  _lib/store.js         JSONBin read/write, key read from the environment
  _lib/auth.js          scrypt password hashing, signed session tokens
  _lib/validation.js    Input validation, date and id helpers
  rooms/                GET /api/rooms, GET /api/rooms/:id
  auth/                 POST /api/auth/register, POST /api/auth/login
  bookings/             GET|POST /api/bookings, POST /api/bookings/:id/cancel
src/
  pages/                Home, RoomDetails, Dashboard, SignIn, SignUp, NotFound
  hooks/                TanStack Query wrappers around the API client
  lib/api.ts            Typed fetch client, attaches the bearer token
  store/                Redux slice for the signed-in user
tests/api.test.js       Unit tests for the API rules
```

The browser never talks to the data store. Every read and write goes through
`/api`, which holds the JSONBin key in an environment variable, hashes
passwords, signs the session token, and recomputes prices and ownership on the
server. The client cannot set its own price, user id, or booking status.

### API

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/rooms?page&limit&type&min&max&sort` | Filtered, sorted, paginated |
| GET | `/api/rooms/:id` | Single room |
| POST | `/api/auth/register` | `{ name, email, password }` → `{ user, token }` |
| POST | `/api/auth/login` | `{ email, password }` → `{ user, token }` |
| GET | `/api/bookings` | Requires `Authorization: Bearer <token>` |
| POST | `/api/bookings` | `{ roomId, checkInDate, checkOutDate }` (YYYY-MM-DD) |
| POST | `/api/bookings/:id/cancel` | Owner only |

## Running locally

```bash
npm install
cp .env.example .env      # then fill in the values
```

`.env` (server only, never committed):

```
JSONBIN_KEY=<your JSONBin master key>
JSONBIN_BIN_ID=<the bin that holds users and bookings>
AUTH_SECRET=<any long random string>
```

- `npm run dev` starts Vite for the UI only; `/api` routes need the serverless
  runtime, so use one of the options below for a full stack.
- `vercel dev` runs the Vite app and the `/api` functions together.
- `npm run build` type-checks and builds; `npm test` runs the API tests.

Nothing that starts with `VITE_` is safe for secrets: Vite inlines those into
the browser bundle. The key here is read on the server as `JSONBIN_KEY`.

## Known limitations

- JSONBin stores everything in a single JSON document, so two simultaneous
  writes can overwrite each other. Fine for a demo; a real deployment wants a
  database with row-level writes.
- Accounts are email + password with no email verification or password reset.
- No payments: a booking is a reservation record, not a charge.
