# Evently: Event Ticket Booking Platform

**Live demo:** https://evently-frontend-swart.vercel.app/
**Backend API:** https://evently-backend-pt3i.onrender.com/
**GitHub repository:** https://github.com/Vanishagupta18/Evently

Evently is a full-stack event ticket booking application. Visitors browse and search upcoming events, customers
register, book tickets and cancel bookings, and administrators manage events, seats and bookings from a dashboard.
It was built for the Incubyte Software Craftsperson Apprenticeship assessment (TDD Kata: Event Ticket Booking System).

![Evently home page](screenshots/01-visitor-home.png)

## Administrator Demo Access

A dedicated reviewer administrator exists so you can see the admin dashboard without registering.

| | |
| --- | --- |
| **Admin login URL** | https://evently-frontend-swart.vercel.app/admin/login |
| **Demo email** | `demo-admin@evently.example` |
| **Demo password** | `demoAdmin@123` |

**For the reviewer**

1. Open the admin login URL above, or choose **Admin Access** in the site header.
2. Sign in with the demo email and password.
3. You land on the dashboard: Overview, Manage Events, Add New Event and Bookings.
4. To see the customer side, use **Register** on the main site. A customer account cannot open admin pages, and
   the admin API refuses it.

The demo account is a separate administrator, created by the seed script from `DEMO_ADMIN_EMAIL` and
`DEMO_ADMIN_PASSWORD`. Its password is stored only as a bcrypt hash. The demo database holds no real personal data.
Setup is described in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Live Application

### Customer
1. Open the [Evently website](https://evently-frontend-swart.vercel.app/). Events can be browsed without logging in.
2. Register for an account (any email, password of 8 or more characters) or log in.
3. Open an event, choose the number of tickets and book.
4. Open **My Bookings** to view bookings or cancel one before the event starts.

### Administrator
Use the [admin login page](https://evently-frontend-swart.vercel.app/admin/login) with the credentials above.
Registration never creates an administrator, and every admin action is also checked on the server.

## Features

### Customer
- Browse and search events; filter by category, date range and price.
- Event details with available seats. **Book** is disabled when an event is sold out or has started.
- Register and log in with JWT authentication.
- Booking confirmation with a booking reference.
- **My Bookings** with a **Cancel** button on bookings that can still be cancelled.

### Administrator
- Dashboard overview: total events, upcoming events, total bookings, tickets sold (confirmed bookings only) and available seats.
- Manage events: search, filter by category and status, sort, and page through the list (10 per page).
- Create, edit and delete events, and add seats to an event.
- View all bookings.

## Business Rules

| Rule | How it is enforced |
| --- | --- |
| Unique event code | Database unique constraint, plus a clear validation error on create and update. |
| Ticket count | A whole number of at least 1 and not more than the seats available. Invalid requests are rejected and seats do not change. |
| No past events | An event whose date and time have passed cannot be booked. |
| Booking record | Stores user, event, tickets, total price (price at booking time x tickets), booking time and status. |
| Cancellation | Only the booking owner, only before the event starts, never twice. Seats are returned once. |

Booking, cancelling and adding seats lock the event row (`SELECT ... FOR UPDATE`), so concurrent requests cannot oversell.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express 5, TypeScript, Zod validation, helmet, cors |
| Database | PostgreSQL 16 |
| ORM | Prisma 7 |
| Authentication | JWT, bcryptjs |
| Testing | Vitest, Supertest, React Testing Library, scripted real-browser checks (Playwright) |
| Deployment | Vercel (frontend), Render (API and database) |

## API

Base URL: https://evently-backend-pt3i.onrender.com/ (status check: `/health`)

| Method and path | Access |
| --- | --- |
| `POST /api/auth/register`, `POST /api/auth/login` | Public |
| `GET /api/events`, `GET /api/events/search`, `GET /api/events/:id` | Public, read-only, so visitors can browse |
| `POST /api/events/:id/book` | Logged-in user |
| `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats` | Admin |
| `GET /api/bookings/me`, `POST /api/bookings/:id/cancel` | Logged-in user (cancel: owner only) |
| `GET /api/admin/overview`, `/events`, `/bookings` | Admin |

Errors always look like `{ "error": { "message": "...", "fields": { ... } } }`. Full details are in [docs/API.md](docs/API.md).

> Design note: the assessment lists the event endpoints as protected. Reading events is public here so visitors can
> browse before signing up. Booking, bookings, admin views and every change to events still require a token.

## Run Locally

### Prerequisites
- Node.js 22.12 or later
- Docker Desktop
- Git

### 1. Clone the repository

```powershell
git clone https://github.com/Vanishagupta18/Evently.git
cd Evently
```

### 2. Start PostgreSQL

```powershell
docker compose up -d
```

### 3. Configure and start the backend

```powershell
cd backend
copy .env.example .env
```

Edit `backend/.env`: set `JWT_SECRET` (32 or more characters), `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The database
URL in `.env.example` already matches the Docker database. Optionally set `DEMO_ADMIN_EMAIL` and
`DEMO_ADMIN_PASSWORD` to also create a reviewer administrator (set both or neither). Then run:

```powershell
npm ci
npx prisma migrate deploy
npm run db:seed        # administrator, optional demo administrator and sample events
npm run dev            # API on http://localhost:4000
```

### 4. Start the frontend

In a second terminal:

```powershell
cd frontend
npm ci
npm run dev            # app on http://localhost:5173
```

Sign in at http://localhost:5173/admin/login with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `.env`.

## Testing

```powershell
cd backend;  npm test      # backend, against a real PostgreSQL test database
cd frontend; npm test      # frontend
```

If the `evently_test` database is missing, run
`docker compose exec db psql -U evently -c "CREATE DATABASE evently_test"`.

Latest results (see [test-reports/](test-reports/) and [docs/TESTING.md](docs/TESTING.md)):

- Backend: 148 tests passing, about 94% statement coverage.
- Frontend: 77 tests passing.
- Scripted browser checks: 22 customer checks and 33 admin and access checks passing.

Development followed test-first practice: tests are committed before the feature that makes them pass
(`test:` commits followed by `feat:` commits in the history).

## Screenshots

| | |
| --- | --- |
| ![Discovery](screenshots/04-discovery.png) Discovery and search | ![Event details](screenshots/05-event-details.png) Event details and booking |
| ![Confirmation](screenshots/07-booking-confirmation.png) Booking confirmation | ![My bookings](screenshots/08-my-bookings.png) My Bookings |
| ![Admin overview](screenshots/12-admin-overview.png) Admin overview | ![Manage events](screenshots/13-admin-manage-events.png) Manage events |
| ![Add event](screenshots/14-admin-add-event.png) Add event | ![Add seats](screenshots/16-admin-add-seats.png) Add seats |

Mobile views are in `screenshots/m-*.png`.

## Project Structure

```text
Evently/
├── backend/           Express API, Prisma schema and migrations, seed scripts, tests
├── frontend/          React app and tests
├── docs/              API.md, TESTING.md, DEPLOYMENT.md
├── test-reports/      Test output and browser-check reports
├── screenshots/       Application screenshots
├── prompts/           AI chat history
├── design-reference/  Visual reference used for the UI
└── README.md
```

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): managed PostgreSQL, the API (build, migrate, start), the frontend as a
static site with `VITE_API_URL` set at build time, and how to create or update the demo administrator in the
deployed database.

## Notes and Limits

- No email is sent.
- Event times are stored in UTC with an IANA timezone.
- Deleting an event is a soft delete: bookings are kept and the event leaves discovery.
- Event images in the seed data are original illustrations served from `frontend/public/events`.

## My AI Usage

> **Author: replace the bracketed parts with your own account before submitting.** The assessment asks for your
> own description and reflection, and you will be asked about it in the interview.

**Tools used:** Claude (Anthropic), through the Claude app and Claude Code. [Add any other tool you used.]

**How I used it**
- Planning: reviewing the assessment and the Google Stitch designs, and agreeing the architecture, data model and
  business-rule decisions before coding.
- Backend: generating boilerplate and writing tests first (red), then the code to make them pass (green), for
  authentication, events, bookings, cancellation, add-seats and the admin endpoints.
- Frontend: building the React screens from the Stitch design reference, with component tests.
- Debugging: npm TLS failures on Windows, a Prisma connection error caused by a second PostgreSQL on port 5432,
  and a seed that pointed at a Render-internal database address.
- Deployment and documentation: the demo administrator seed, deployment steps, test reports and this README.
- [Describe what you wrote or changed yourself, and what you reviewed.]

**Reflection:** [Write in your own words: what AI sped up, what you had to correct or decide yourself, what you
verified by running it, and what you would do differently.]

Every AI-assisted commit carries a `Co-authored-by:` trailer. The complete, unedited chat history is in the
[`prompts/`](prompts/) folder.

---

Developed as a full-stack event booking project for the Incubyte Software Craftsperson Apprenticeship assessment.