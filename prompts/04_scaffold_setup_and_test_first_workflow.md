# 04 Scaffold Setup And Test First Workflow

> Verbatim excerpt from the supplied text; source lines 425–505.

Step 1 setup, before I create files. Batch 1 (now) is the repository root, backend skeleton and database environment. Batch 2 is the frontend and design tokens, and batch 3 is the shared components.

Added now	Why
express 5	HTTP API. Version 5 passes errors from async handlers to the error handler.
typescript 5.9	Type checking. I'm choosing it over the much newer 7.0 to limit tooling surprises.
tsx	Runs TypeScript directly in development.
vitest 4, supertest	Test runner, and HTTP tests without opening a port.
prisma, @prisma/client, @prisma/adapter-pg 7.10.1	Schema, migrations and typed queries. Pinned because npm's latest tag for prisma is a release candidate.
dotenv	Loads local settings from .env.
@types/*	Type definitions.
PostgreSQL 16	Real database. Docker Compose is the easy local option.

Added later, when first needed: zod (input validation), bcryptjs (password hashing) and jsonwebtoken (JWT) in step 2.

The backend will be split into app.ts, which builds the Express app, and server.ts, which listens, so tests can use the app without a port.

This is an npm bug triggered by the optional peer dependencies of the newest Vite-based tools. Vitest 3.2 depends on an older Vite line, so I'll try that instead of switching off npm's peer checks.

Vitest 3.2 has known security advisories, so I won't ship it. Vitest 4.1.12 fixes them. I'll try it with Vite pinned to version 7, which should avoid the npm bug.

The lockfile installs with the bundled npm, and the test-tool advisories are gone. Now the red step: tests for how the API answers bad requests, run against the empty app.

Batch 1 is ready as three zips, one per commit. Each keeps the exact file paths. If your scaffold already has a README.md, .gitignore or package.json, compare before overwriting.

Run and commit

You need Node 22.12 or later (22.x), Docker or PostgreSQL 16, and Git Bash or PowerShell.

1. Scaffold. Extract 01-scaffold.zip into the repository root, and your Stitch export into design-reference/. Then:

bash
docker compose up -d
cd backend
cp .env.example .env
npm ci
npm run typecheck
npm run db:check
cd ..
git add -A
git commit --cleanup=verbatim -m "chore: scaffold project and backend tooling


Co-authored-by: Claude <AI@users.noreply.github.com>"

2. Red. Extract 02-red-tests.zip, run npm test in backend/ and expect 2 failures. From the root:

bash
git add -A
git commit --cleanup=verbatim -m "test: expect JSON errors for unknown route and bad body


Co-authored-by: Claude <AI@users.noreply.github.com>"

3. Green. Extract 03-green.zip and expect 2 passes. From the root:

bash
git add -A
git commit --cleanup=verbatim -m "feat: return consistent JSON errors from the API


Co-authored-by: Claude <AI@users.noreply.github.com>"
Why it failed, then passed

Express already returned 404 and 400, so the status checks passed. The failures were on the body, which wasn't our JSON. middleware/errors.ts fixes that with one error shape, { error: { message } }, for the frontend to read.

Other errors still go to Express's default handler. A safe 500 response gets its own failing test in step 2. The code is small enough that there's no separate refactor commit.

What I checked

From a clean folder, I ran the install, type check, red tests, green tests, build, both server start commands and the commit format.

Not checked:

Database: docker compose couldn't run here.
Prisma: this workspace blocks Prisma's engine download, so db:check is untested.
Things to know
Audit warnings: npm audit reports 3 high findings, all from the effect package that Prisma pulls in. Don't run npm audit fix --force, which would downgrade to Prisma 6.
Vite in the backend: it's pinned to version 7 to avoid an npm install bug with Vitest. Use npm ci so you get the tested versions.
Step 2 testing: I can't generate the Prisma client here, so you'd run the database tests and send me the output. Alternatively, upload your generated backend/src/generated/ folder and I can try running them here.

Please send the results of db:check and npm test. Then I'll do batch 2: the React and Tailwind setup with the Stitch design tokens.
