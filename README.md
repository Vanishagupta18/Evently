# Evently

Event ticket booking system: React and TypeScript frontend, Express and PostgreSQL backend.

## Run locally

Requires Node 22.12 or later (22.x) and Docker (or your own PostgreSQL 16).

```bash
docker compose up -d
cd backend
cp .env.example .env
npm ci
npm run db:check
npm test
npm run dev
```

If you use your own PostgreSQL, create the `evently` and `evently_test` databases and edit `.env`.

## My AI Usage

To be written by the author before submission.
