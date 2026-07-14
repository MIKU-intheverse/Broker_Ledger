# BrokerDash

A full-stack dashboard for brokers to manage clients and track trades: register/log in, add clients, log trades one at a time or import them in bulk from a CSV, and see portfolio activity summarized on a dashboard.

**Stack:** React + TypeScript (Vite, Tailwind CSS v4) on the frontend, Node.js + Express + MongoDB (Mongoose) on the backend, JWT auth with bcrypt-hashed passwords.

## Why this project

This is a rebuild of an earlier trading-dashboard project of mine, redone with production-hygiene practices that the original lacked: no secrets committed to the repo, hashed passwords, consistently enforced auth on protected routes, validated input, and automated tests. See [`SECURITY_NOTES.md`](./SECURITY_NOTES.md) for a direct list of what changed and why.

## Features

- **Auth** — register/login with JWT; passwords hashed with bcrypt (12 rounds); protected API routes verify the token server-side, not just hide UI in the frontend.
- **Clients** — CRUD for client records (name, email, phone, balance, risk profile), scoped per broker.
- **Trades** — log a single trade, or bulk-import from a CSV (`symbol,side,quantity,price,tradedAt`) via a real CSV parser with per-row validation and a summary of what imported vs. what was skipped and why.
- **Dashboard** — client count, total trade count, buy/sell volume, top symbols by volume (Mongo aggregation pipeline), and a feed of recent trades.
- **Tests** — an integration test suite for the auth flow (register, duplicate rejection, weak-password rejection, login, protected-route gating) using an in-memory MongoDB instance.

## Project structure

```
brokerdash-pro/
├── server/                 Express API
│   ├── src/
│   │   ├── config/db.js        Mongo connection
│   │   ├── models/              User, Client, Trade (Mongoose schemas)
│   │   ├── routes/              auth, clients, trades, dashboard
│   │   ├── middleware/          auth (JWT check), validate, errorHandler
│   │   ├── __tests__/           auth.test.js (supertest + mongodb-memory-server)
│   │   ├── app.js               Express app assembly (testable, no listen())
│   │   └── server.js            entry point: loads env, connects DB, listens
│   └── .env.example
├── client/                 React + Vite frontend
│   └── src/
│       ├── pages/                Login, Register, Dashboard, Clients, TradeLog
│       ├── components/           AppShell, TickerTape, StatCard, ui.tsx, ProtectedRoute
│       ├── context/AuthContext.tsx
│       ├── api/                  axios client + typed API calls
│       └── types/
├── docker-compose.yml       spins up local MongoDB
├── sample-trades.csv        example file for the CSV import feature
└── .github/workflows/ci.yml  runs backend tests + frontend build on push
```

## Running locally

### 1. Database

Easiest path — Docker:

```bash
docker compose up -d
```

Or point `MONGO_URI` at a MongoDB Atlas cluster instead; either works.

### 2. Backend

```bash
cd server
cp .env.example .env      # then edit MONGO_URI / JWT_SECRET if needed
npm install
npm run dev                # http://localhost:4000
```

Generate a real JWT secret rather than using the placeholder:

```bash
openssl rand -hex 32
```

### 3. Frontend

```bash
cd client
cp .env.example .env      # VITE_API_URL, defaults to http://localhost:4000/api
npm install
npm run dev                # http://localhost:5173
```

Register an account in the UI, add a client, then either log a trade manually or upload `sample-trades.csv` from the repo root against that client to see the CSV import in action.

### Running tests

```bash
cd server
npm test
```

This uses `mongodb-memory-server`, which downloads a MongoDB binary the first time it runs — it needs outbound network access on first run (subsequent runs are cached).

## API overview

All routes are prefixed `/api`. Routes marked 🔒 require `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create a broker account |
| POST | `/auth/login` | Log in, returns a JWT |
| GET | `/auth/me` 🔒 | Current user |
| GET | `/clients` 🔒 | List your clients |
| POST | `/clients` 🔒 | Create a client |
| PUT | `/clients/:id` 🔒 | Update a client |
| DELETE | `/clients/:id` 🔒 | Delete a client |
| GET | `/trades` 🔒 | List trades (optional `?client=<id>`) |
| POST | `/trades` 🔒 | Log a single trade |
| POST | `/trades/upload` 🔒 | Bulk-import trades from a CSV (`multipart/form-data`: `file`, `client`) |
| DELETE | `/trades/:id` 🔒 | Delete a trade |
| GET | `/dashboard/summary` 🔒 | Aggregated stats for the dashboard |

## Design notes

The frontend leans into a trading-floor visual language rather than a generic admin-template look: a near-black navy surface, an amber accent (deliberately not the teal/terracotta defaults), monospace numerals for anything financial, and a decorative scrolling ticker tape as the dashboard's signature element. Green/red are reserved for actual buy/sell and gain/loss semantics, not decoration.

## Known limitations / what I'd add next

- JWTs are stored in `localStorage`, which is simple but vulnerable to XSS; a production version would use an httpOnly cookie plus CSRF protection instead.
- No refresh-token flow — sessions just expire when the JWT does (24h by default).
- No role-based restriction beyond `broker`/`admin` on the schema; there's no admin UI yet that uses the distinction.
- Charting is a single bar chart off aggregated volume; a real OHLC/candlestick view would need a market-data source, which is out of scope here since this app manages a broker's own client trades rather than live market feeds.
- No pagination on clients/trades lists — fine at demo scale, would need it before real usage.

## License

MIT
