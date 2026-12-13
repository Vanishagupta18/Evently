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

## 3. Create the tables and the demo administrator

Run these once from your own computer, pointing at the managed database. In PowerShell:

```powershell
cd backend
$env:DATABASE_URL = "<managed database connection string>"
$env:ADMIN_EMAIL = "demo-admin@evently.example"
$env:ADMIN_PASSWORD = "<a dedicated demo password, 8+ characters>"
npx prisma migrate deploy      # creates the tables
npm run db:seed                # creates the administrator and six sample events
Remove-Item Env:DATABASE_URL, Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
```

- Use a password that is **only** for this demo, never a personal password, and give it to reviewers separately
  from the repository.
- The seed is safe to repeat. It never changes an existing administrator's password.
- Registration on the website always creates a customer. Only this seeded account is an administrator.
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
