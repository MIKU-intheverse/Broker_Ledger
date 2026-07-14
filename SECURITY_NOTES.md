# Security notes

This project is a rebuild of an earlier one that had several real problems. Listed directly, because being upfront about what was wrong and how it was fixed is more useful in an interview than pretending it was always clean.

| Issue in the original | Fix here |
|---|---|
| MongoDB Atlas connection string with a live username/password hardcoded in `config/database.js` and committed to git | `MONGO_URI` is read from `process.env`, loaded via `.env` (gitignored); `.env.example` documents the shape without real values; `connectDB()` throws immediately if it's missing instead of silently doing nothing |
| JWT signing secret hardcoded as a literal string | `JWT_SECRET` is env-only; README tells you to generate one with `openssl rand -hex 32` rather than shipping a default |
| No visible password hashing before saving new users | `User` schema hashes with bcrypt (12 salt rounds) in a `pre('save')` hook, so it's automatic for every code path that creates/updates a password, not just the register route |
| Auth middleware commented out on routes that should have required it; upload route had no auth check at all | Every clients/trades/dashboard route is mounted behind `requireAuth`, verified in the auth integration test (`blocks access to protected routes without a token`) |
| Manual `.split(',')` CSV parsing | Uses `csv-parse`, plus explicit per-row validation with a report of what imported vs. what was skipped and why |
| Passwords returned in API responses | `User.toJSON` transform strips `password` (and `__v`) from every serialized response, and the field is `select: false` at the schema level so it's excluded by default even when the code forgets `.select('+password')` |
| No rate limiting on auth endpoints | `express-rate-limit` caps `/api/auth/*` at 50 requests per 15 minutes per IP |
| No automated tests | `server/src/__tests__/auth.test.js` covers register, duplicate-username rejection, weak-password rejection, login, wrong-password rejection, and protected-route gating, run against an in-memory MongoDB via `mongodb-memory-server` |

If you're presenting this project, it's worth being able to explain *why* each of these matters in your own words rather than just listing them — that's usually what an interviewer is actually probing for.
