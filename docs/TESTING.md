# Testing

```powershell
docker compose up -d
cd backend; npm ci; npm test          # 108 integration tests on a real PostgreSQL (evently_test)
cd ..\frontend; npm ci; npm test      # 29 component and logic tests
```

Backend tests rebuild `evently_test` from the migration files and refuse to run against a
database whose name does not end in `_test`. They were written before the code (red, then green).
Concurrency tests cover 20 simultaneous bookings for 5 seats, simultaneous cancellations,
simultaneous duplicate event codes, and capacity changes during booking; removing the row lock
makes the overselling test fail.

Reports: `test-reports/`. A browser walkthrough of both roles is in
`test-reports/e2e-browser-check.py` (Playwright, run against `vite preview` and the API).

Not covered: automated visual diffing against Stitch, load testing, email (none is sent).
