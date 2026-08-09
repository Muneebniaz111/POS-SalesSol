# Deploying DeviceDesk to Vercel (CLI only, no GitHub)

The code is now ready to deploy as-is — same behavior on localhost and on
Vercel. You'll deploy **two** Vercel projects from this one folder:
`server` (API) and `client` (frontend). This has to be run from *your*
machine/terminal, since it needs your own Vercel login and your own
MongoDB Atlas database — I can't create accounts or log in on your behalf.

Total time: ~15 minutes.

---

## 0. One-time setup

```bash
npm install -g vercel
vercel login          # opens a browser / emails a confirmation link
```

You also need a MongoDB database that's reachable from the internet
(Vercel functions can't reach `mongodb://127.0.0.1`). Free tier is fine:

1. Go to https://www.mongodb.com/cloud/atlas/register and create a free
   (M0) cluster.
2. Database Access → add a user with a username/password.
3. Network Access → Add IP Address → **Allow Access from Anywhere**
   (`0.0.0.0/0`) — required since Vercel's serverless IPs aren't static.
4. Get your connection string (Connect → Drivers), it looks like:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/phone_pos?retryWrites=true&w=majority`

Keep that string handy for step 1.

---

## 1. Deploy the API (`server/`)

```bash
cd server
vercel                 # first run: link/create the project, accept defaults
```

Answer the prompts: **Set up and deploy → yes**, pick your scope, **link
to existing project → no**, project name e.g. `devicedesk-api`, directory
`./`, and let it auto-detect (no build step needed — it's a Node
serverless function).

Then set your real environment variables (replace the Atlas URI, and use
`*` for CLIENT_ORIGIN for now — you'll tighten it in step 3):

```bash
vercel env add MONGO_URI production
# paste your mongodb+srv://... connection string when prompted

vercel env add CLIENT_ORIGIN production
# paste: *   (temporary — replace with your real client URL in step 3)
```

Deploy to production:

```bash
vercel --prod
```

Copy the production URL it prints, e.g. `https://devicedesk-api.vercel.app`.
Test it:

```bash
curl https://devicedesk-api.vercel.app/api/health
# -> {"status":"ok"}
```

---

## 2. Deploy the frontend (`client/`)

```bash
cd ../client
vercel env add VITE_API_URL production
# paste: https://devicedesk-api.vercel.app/api   (your API URL from step 1, with /api on the end)

vercel --prod
```

Vercel auto-detects Vite and builds it. Copy the printed URL, e.g.
`https://devicedesk-app.vercel.app` — **that's the link to send.**

---

## 3. Lock CORS down to your real frontend URL

Now that you know the client's URL, go back and tighten `CLIENT_ORIGIN`
so only your deployed frontend (not `*`) can call the API:

```bash
cd ../server
vercel env rm CLIENT_ORIGIN production
vercel env add CLIENT_ORIGIN production
# paste: https://devicedesk-app.vercel.app   (no trailing slash)

vercel --prod    # redeploy so the new env var takes effect
```

---

## 4. Sanity check

Open the client URL in a browser, and check the Dashboard/Inventory pages
load data (confirms the frontend is reaching the API and the API is
reaching MongoDB). If something's blank, open browser dev tools → Network
tab and check for CORS or 500 errors — 9 times out of 10 it's `MONGO_URI`
or `CLIENT_ORIGIN` not matching exactly.

---

## Local development still works unchanged

```bash
cd server && cp .env.example .env && npm install && npm run dev   # localhost:5000
cd client && cp .env.example .env && npm install && npm run dev   # localhost:5173
```

## What changed in the code to make this deployable

- `server/app.js` — the Express app itself (routes/middleware), with no
  `listen()` call.
- `server/server.js` — local-only entrypoint: imports `app.js`, connects
  to Mongo, calls `app.listen()`. Unchanged behavior for `npm run dev`.
- `server/api/index.js` + `server/vercel.json` — Vercel serverless
  entrypoint: same `app.js`, wrapped so Vercel can run it as a function
  and every path gets routed to it.
- `server/config/db.js` — now caches the Mongo connection instead of
  reconnecting (and exiting the process) on every request, which is
  required for serverless.
- `client/vercel.json` — rewrites all routes to `index.html` so
  React Router's client-side routing works on refresh/deep links.
- No business logic, routes, or data models were changed.
