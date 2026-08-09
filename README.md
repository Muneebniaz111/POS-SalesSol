# DeviceDesk — Phone Store POS (MERN)

A lightweight point-of-sale system for a phone/electronics store: sell devices,
buy used devices from customers, and handle trade-ins — all backed by a live
inventory. No login/auth in this version (single-shop, in-store use).

Stack: **MongoDB, Express, React (Vite), Node** · Tailwind CSS for a small,
fast, fully responsive UI (works on a phone, tablet register, or desktop).

## Project layout

```
phone-pos/
  server/   Express + Mongoose API
  client/   React (Vite) frontend
```

## 1. Prerequisites

- Node.js 18+
- A MongoDB instance — local (`mongod`) or a free MongoDB Atlas cluster

## 2. Backend setup

```bash
cd server
cp .env.example .env      # edit MONGO_URI if needed
npm install
npm run dev                # nodemon, http://localhost:5000
```

`.env` values:

```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/phone_pos
CLIENT_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=300
TX_RATE_LIMIT_WINDOW_MS=60000
TX_RATE_LIMIT_MAX=30
```

## 3. Frontend setup

In a second terminal:

```bash
cd client
cp .env.example .env       # points at the API, defaults to localhost:5000
npm install
npm run dev                 # http://localhost:5173
```

Open http://localhost:5173 — the dashboard, inventory, sell, buy, trade-in,
and history pages are all live against your local API.

## 4. How the flows work

- **Sell** — search in-stock items, build a cart, checkout. Stock quantities
  decrement automatically.
- **Buy** — enter a used device's details and what you'll pay the customer.
  On submit it's paid out and the device is added to inventory as a new
  listing (condition "used", source "purchase").
- **Trade** — combines both: the customer's old device is credited and added
  to inventory, and the new device(s) they're taking are deducted from stock
  in the same transaction. The net amount (customer pays vs. store pays) is
  calculated automatically.
- **Inventory** — full CRUD on products: name, brand, category, condition,
  storage/color, IMEI/serial, cost & selling price, quantity. Low-stock items
  are flagged.
- **Dashboard** — today's sales, today's payouts, stock levels, low-stock
  count, and a feed of recent transactions.

## 5. Data model (quick reference)

- `Product` — one inventory row per device/accessory (or per unit, if you
  track IMEIs individually).
- `Transaction` — one row per sell/buy/trade event, storing line items and/or
  the traded-in device plus the net amount.

## 6. Deploying

- **API**: any Node host (Render, Railway, Fly.io, a VPS). Set `MONGO_URI`
  to an Atlas connection string and `CLIENT_ORIGIN` to your deployed frontend
  URL. Use MongoDB Atlas (or a self-managed replica set) if you want the
  multi-document transactions described below to actually run atomically —
  see the note in section 7.
- **Frontend**: `npm run build` in `client/` produces a static `dist/`
  folder — deploy to Vercel, Netlify, or serve it from the API host. Set
  `VITE_API_URL` to your deployed API's `/api` URL before building.

## 7. Security

The API layer implements the following, all added without changing any
buy/sell/trade business logic or request/response shapes the frontend
relies on:

| Mechanism | Where | What it does |
|---|---|---|
| **Security headers** | `middleware/security.js` (`helmet()`) | Adds HSTS, `X-Frame-Options`, `X-Content-Type-Options`, and a restrictive default CSP to every response. |
| **CORS** | `middleware/security.js` (`buildCorsOptions`) | Only origins listed in `CLIENT_ORIGIN` (comma-separated) may call the API from a browser. Non-browser requests (curl, mobile, server-to-server) are unaffected. |
| **Rate limiting** | `middleware/security.js` | A general limiter on all `/api/*` routes (`RATE_LIMIT_MAX` per `RATE_LIMIT_WINDOW_MS`), plus a stricter one on `POST /api/transactions/sell|buy|trade` (`TX_RATE_LIMIT_MAX` per `TX_RATE_LIMIT_WINDOW_MS`) to blunt accidental double-submits and abuse. |
| **NoSQL injection protection** | `middleware/security.js` (`express-mongo-sanitize`) | Strips any request key starting with `$` or containing `.` from `body`/`query`/`params` before it can reach a Mongoose query — the NoSQL analogue of SQL injection protection. Only touches object *keys*; ordinary text values are untouched. |
| **Input validation** | `middleware/validators.js` (`express-validator`) | Every product and transaction endpoint validates required fields, types, string lengths, numeric ranges (e.g. prices ≥ 0, quantities ≥ 1), enum values (category/condition/payment method), and that referenced product IDs are valid Mongo IDs — before any DB write. Failures return `400` with a field-by-field error list. |
| **Server-side business validation** | `routes/transactions.js` | Beyond field validation: stock-sufficiency checks (can't sell/trade more than is in stock), computed totals are never trusted from the client, and duplicate IMEIs are rejected (`409`). |
| **Database transactions** | `utils/transactions.js` (`runWithTransaction`) | Sell/buy/trade each touch multiple documents (stock updates, a new inventory row, the transaction record). These now run inside a real MongoDB session/transaction, so a failure partway through rolls back everything instead of leaving inventory half-updated. **Requires MongoDB to run as a replica set** (Atlas clusters have this by default). Against a plain standalone `mongod`, transactions aren't supported — the code detects this and automatically falls back to the original sequential writes, so local development keeps working unchanged either way. |
| **Database constraints** | `models/Product.js`, `models/Transaction.js` | Schema-level `min: 0` (or `min: 1`) validators on all prices/quantities as a second line of defense under the API validation, plus a unique index on `Product.imei` (ignoring blanks) so two inventory rows can't share a serial number. |
| **Environment variables** | `.env.example` | `MONGO_URI`, `CLIENT_ORIGIN`, rate-limit thresholds, and `NODE_ENV` are all configurable per environment rather than hardcoded. |

Everything above was verified against a live instance of the middleware
stack: security headers present on responses, CORS correctly allows the
configured origin and rejects others, malformed transaction payloads are
rejected with clear validation errors, well-formed ones pass through, and
the transaction-endpoint rate limiter trips with a `429` after the
configured number of requests.

## 8. Notes on scope

This is intentionally lean: no auth, no receipt printing, no barcode
scanning hardware integration. Those are natural next additions — the data
model already has room for roles (add a `User` model + JWT), and IMEI fields
are in place if you want to wire up a barcode/QR scanner on the Sell and Buy
pages.
