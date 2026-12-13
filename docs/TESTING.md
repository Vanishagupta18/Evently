# Testing

```powershell
docker compose up -d
cd backend; npm ci; npm test          # 130 integration tests on a real PostgreSQL (evently_test)
cd ..\frontend; npm ci; npm test      # 77 component and logic tests
```

Backend tests rebuild `evently_test` from the migration files and refuse to run against a
database whose name does not end in `_test`. They were written before the code (red, then green).
Concurrency tests cover 20 simultaneous bookings for 5 seats, simultaneous cancellations,
simultaneous duplicate event codes, and capacity changes during booking; removing the row lock
makes the overselling test fail.

Reports: `test-reports/`.

Real-browser checks (Playwright for Python) run against the API and `vite preview` with a seeded database:

```powershell
cd frontend; npm run build; npx vite preview --port 4173      # website, with /api proxied to port 4000
# in another terminal, from the repository root (needs: pip install playwright; playwright install chromium)
$env:ADMIN_PASSWORD = "<the ADMIN_PASSWORD from backend/.env>"
python test-reports/e2e-customer-check.py          # 22 checks: register, browse, book, cancel, sold out, phone width
python test-reports/e2e-admin-access-check.py      # 33 checks: visitor access, admin login, every admin feature, restrictions
```

Each prints PASS or FAIL per check, and the last results are saved as `e2e-customer-report.txt` and
`e2e-admin-access-report.txt`. They create their own uniquely named data and remove what they create, except the
customer accounts and bookings, which are left in the database.

Not covered: automated visual diffing against Stitch, load testing, email (none is sent), and a deployed environment (nothing is deployed yet).
