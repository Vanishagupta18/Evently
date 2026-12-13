# Deployment

Evently is three pieces: a static React site, an Express API, and PostgreSQL. **Nothing is deployed from this
repository yet.** These are the steps to do it, and every value below is a placeholder for you to replace.

## 1. Database

Create a managed PostgreSQL 16 database and copy its connection string. Many hosts require `?sslmode=require`
on the end of it.

## 2. API (Express)

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Connection string from step 1 |
| `JWT_SECRET` | 32 or more random characters. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CORS_ORIGIN` | The website's origin, for example `https://evently.example`. Several origins can be separated by commas. |
| `PORT` | Usually provided by the host |

- Build command: `cd backend && npm ci && npm run build`
- Start command: `cd backend && npm start`
- Health check path: `/health` (returns `200 {"status":"ok","database":"up"}`, or `503` if the database is down)
- `GET /` returns a small JSON description, so a person who opens the API address can tell what it is.

## 3. Create the tables, the demo reviewer administrator and sample events

The reviewer gets a dedicated administrator account, separate from your own. It is created by the seed script
from two settings, `DEMO_ADMIN_EMAIL` and `DEMO_ADMIN_PASSWORD`.

**Changing environment variables in Render does not create or update any account.** The running API never reads
these two settings. Only `npm run db:seed` does, and it writes to whichever database it is pointed at. So run the
seed yourself against the deployed database:

1. In Render, open your PostgreSQL database and copy the **External Database URL** (the Internal URL only works
   from inside Render, and fails from your computer with `P1001 ... dpg-...`).
2. In PowerShell, from the repository root:

```powershell
cd backend
$env:DATABASE_URL = "<External Database URL from Render>"
$env:ADMIN_EMAIL = "<your own administrator email>"      # your existing account; its password is not changed
$env:ADMIN_PASSWORD = "<your own administrator password>" # only used if that account does not exist yet
$env:DEMO_ADMIN_EMAIL = "demo-admin@evently.example"
$env:DEMO_ADMIN_PASSWORD = "<a new password used only for the reviewer, 8 to 72 characters>"
npx prisma migrate deploy      # no-op if the tables already exist
npm run db:seed
Remove-Item Env:DATABASE_URL, Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD, Env:DEMO_ADMIN_EMAIL, Env:DEMO_ADMIN_PASSWORD
```

Expected output includes one of `Demo administrator created`, `Demo administrator password updated` or
`Demo administrator already up to date`, then `Seed complete`. The password is never printed.

What the seed does with the demo account (and nothing else):

- **Missing:** creates it with the ADMIN role and a bcrypt hash (same hashing as registration).
- **Exists, password differs:** replaces only its password hash. To change the reviewer password later, run the
  seed again with the new value.
- **Exists, same password:** changes nothing.
- **The email belongs to a customer, or equals `ADMIN_EMAIL`:** stops with an error and changes nothing.
- Your own administrator and all customers are never modified. The seed only sets the ADMIN role on your
  existing `ADMIN_EMAIL` account, as before.
- Set both `DEMO_ADMIN_*` values or neither. With neither set the seed skips the reviewer account.

Storing the two values in Render (optional): Environment tab of the **API web service**, add `DEMO_ADMIN_EMAIL`
and `DEMO_ADMIN_PASSWORD`, then save. This only matters if you run `npm run db:seed` inside a Render shell
(which needs a plan that offers shell access). It does not apply the change by itself. Either way, test the login
yourself before giving the password to anyone.

- Use a password that is **only** for this demo, never a personal password, and give it to reviewers separately
  from the repository.
- Registration on the website always creates a customer. Only seeded accounts are administrators.
- The seed needs the development dependencies (it uses `tsx`), which is why it runs from your computer or from a
  host shell where `npm ci` has been run without `--omit=dev`.

## 4. Website (React)

- Build command: `cd frontend && npm ci && npm run build`, publish the folder `frontend/dist`.
- **Set `VITE_API_URL` before building** to the API's address, for example `https://evently-api.example`. It is
  baked into the build, so rebuild after changing it. Leave it unset only when the host forwards `/api` to the API
  on the same origin.
- Single-page routing: unknown paths must return `index.html`. `frontend/public/_redirects` already does this on
  Netlify and Cloudflare Pages. Other hosts need an equivalent rewrite rule.
- Event pictures ship with the website in `frontend/public/events`, so no separate image hosting is needed.

## 5. Check it

1. Open the API address: it should show `{"name":"Evently API","status":"running",...}`. `/health` should say `ok`.
2. Open the website: events and pictures appear without logging in.
3. Log in at `/admin/login` with the demo administrator and open the dashboard.
4. Register a customer, book tickets and cancel the booking.

Serve both over HTTPS.
