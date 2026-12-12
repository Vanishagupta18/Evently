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

Sign in as the admin from `.env` for the admin area, or register for a customer account.
If the `evently_test` database is missing (the Docker volume pre-dates it), run
`docker compose exec db psql -U evently -c "CREATE DATABASE evently_test"`.

Tests: see `docs/TESTING.md`. API: `docs/API.md`. Deployment: `docs/DEPLOYMENT.md`.

Notes: no email is sent. Event images in the seed data link to the Stitch export's remote URLs.

## My AI Usage

To be written by the author before submission.
