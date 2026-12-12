# Deployment

1. Provision PostgreSQL 16 and set `DATABASE_URL`.
2. Backend env: `DATABASE_URL`, `JWT_SECRET` (32+ random characters), `PORT`, `CORS_ORIGIN` (frontend origin).
3. `cd backend && npm ci && npm run build && npm run db:migrate && npm start`
   (`db:migrate` runs `prisma migrate deploy`; the first admin: set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, run `npm run db:seed` once. The seed also adds sample events.)
4. Frontend: `cd frontend && npm ci && npm run build`, serve `dist/` as static files.
   Either route `/api` to the backend on the same origin, or build with `VITE_API_URL=https://api.example.com`
   and set `CORS_ORIGIN` on the backend. Fall back to `index.html` for unknown paths.
5. Serve over HTTPS. Change the seeded admin password.
