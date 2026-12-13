# Reviewing Evently

| | |
| --- | --- |
| **Live application** | _Not deployed yet. The URL will be added here: `https://<website-url>`_ |
| **API** | _`https://<api-url>/`, with `/health` for a status check._ Locally: http://localhost:4000 |
| **Administrator dashboard** | `<website-url>/admin`. Locally: http://localhost:5173/admin. Direct login page: `/admin/login` |
| **Demo administrator email** | `demo-admin@evently.example` (the `ADMIN_EMAIL` used when seeding the demo database) |
| **Demo administrator password** | Set as `ADMIN_PASSWORD` when seeding the demo database. It is a dedicated password for this demo only and is shared with reviewers separately, never committed. |

**How to look around**

1. Open the website. Events can be browsed without an account.
2. **Customer:** choose **Register**, create an account with any email and a password of 8 or more characters,
   then book tickets, open **My Bookings** and cancel a booking.
3. **Administrator:** choose **Admin Access** in the header (or go to `/admin/login`) and sign in with the demo
   administrator. When signed in as an administrator, an **Admin Dashboard** button appears in the header.

**What a customer can do:** browse and search upcoming events (filter by category, dates and price), read event
details, book tickets, see a booking reference, view their bookings and cancel a booking before the event starts.

**What an administrator can do:** see overview figures (events, upcoming events, bookings, tickets sold, available
seats), search, filter, sort and page through events, create, edit and delete events, add seats, and view all bookings.

**Access rules:** registering never creates an administrator, so the seeded administrator account is required to
see the admin area. Every administrator action is also checked on the server, so opening an admin address without
an administrator login does not work. The demo environment should hold no sensitive data.

---

# Evently

Event ticket booking system: React and TypeScript frontend, Express and PostgreSQL backend.

## Run locally (Windows PowerShell)

Requires Node 22.12+ and Docker (or your own PostgreSQL 16).

```powershell
docker compose up -d
cd backend
copy .env.example .env     # then set JWT_SECRET (32+ characters) and ADMIN_PASSWORD
npm ci
npx prisma migrate deploy
npm run db:seed            # first admin and sample events
npm run dev                # API on http://localhost:4000

# second terminal
cd frontend
npm ci
npm run dev                # app on http://localhost:5173
```

Sign in as the admin from `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) for the admin area, or register for a customer account.
If the `evently_test` database is missing (the Docker volume pre-dates it), run
`docker compose exec db psql -U evently -c "CREATE DATABASE evently_test"`.

## Admin dashboard

Open `/admin` after signing in as the seeded admin. The sidebar has Overview, Manage Events, Add New Event,
Bookings and Logout.

- **Overview:** Total Events, Upcoming Events, Total Bookings, Tickets Sold (confirmed bookings only) and
  Available Seats (upcoming events), all counted from the database. No revenue figures are shown.
- **Manage Events:** search by name, code or venue; filter by category and status (Open, Low Seats, Sold Out,
  Started); sort by date, name or price; 10 events per page. Each row has Add Seats, Edit and Delete.
- **Add and edit events:** validated form; duplicate event codes are rejected. Capacity cannot drop below the
  tickets already booked.
- **Delete:** asks for confirmation and is a soft delete. Bookings are kept and the event disappears from
  discovery.
- **Add Seats:** whole numbers of 1 or more; concurrent requests are serialised by a row lock.
- **Access control:** every `/api/admin/*` route and every event-changing route checks the JWT and then the
  user's role in the database (401 without a token, 403 for customers). The admin pages are also guarded in
  the browser, but the server is what enforces it.
- **Admin account:** there is no sign-up for admins. `npm run db:seed` creates the first admin from
  `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`, which is ignored by Git.

## Troubleshooting on Windows

- **`npm ci` fails with `ERR_SSL_DECRYPTION_FAILED_OR_BAD_RECORD_MAC` or `ERR_SSL_CIPHER_OPERATION_FAILED`:**
  the connection to the registry is being corrupted, often by antivirus HTTPS scanning, a VPN or a flaky
  network driver. Certificate checks stay on. Try
  `$env:NODE_OPTIONS = "--tls-max-v1.2"` in that PowerShell window and repeat `npm ci`; each attempt keeps the
  packages it already downloaded and verified.
- **`P1000 Authentication failed` from Prisma while Docker is running:** another PostgreSQL on the machine is
  using port 5432. Check with `Get-NetTCPConnection -LocalPort 5432 -State Listen`, stop that service
  (administrator PowerShell, `Stop-Service <name>`), then run `docker compose restart db`.

Tests: see `docs/TESTING.md`. API: `docs/API.md`. Deployment: `docs/DEPLOYMENT.md`.

Notes: no email is sent. Event images in the seed data link to the Stitch export's remote URLs.

## My AI Usage

To be written by the author before submission.
