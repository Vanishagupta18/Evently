# Evently – Event Ticket Booking Platform

**Live Demo:** https://evently-frontend-swart.vercel.app/  
**Backend API:** https://evently-backend-pt3i.onrender.com/  
**GitHub Repository:** https://github.com/Vanishagupta18/Evently

Evently is a full-stack event ticket booking application. Visitors can browse and search upcoming events, customers can register, book tickets and cancel bookings, and administrators can manage events, seats and bookings through a dedicated dashboard.

The application was developed for the **Incubyte Software Craftsperson Apprenticeship assessment – TDD Kata: Event Ticket Booking System.**

## Administrator Demo Access

A dedicated reviewer administrator account is available to explore the admin dashboard without registering.

| Detail | Value |
|---|---|
| Admin Login URL | https://evently-frontend-swart.vercel.app/admin/login |
| Demo Email | demo-admin@evently.example |
| Demo Password | demoAdmin@123 |

### For the Reviewer

1. Open the admin login URL or select **Admin Access** in the website header.
2. Sign in using the demo email and password above.
3. Explore the dashboard, including Overview, Manage Events, Add New Event and Bookings.
4. To explore the customer experience, register through the main website.

The demo administrator is a separate account created through the seed script using `DEMO_ADMIN_EMAIL` and `DEMO_ADMIN_PASSWORD`. Its password is stored as a bcrypt hash. The demo database does not contain real personal data.

Deployment and demo-account setup instructions are available in `docs/DEPLOYMENT.md`.

## Live Application

### Customer Features

- Browse events without logging in.
- Register and log in to an account.
- Search and filter events.
- View event details and available seats.
- Select the number of tickets and book an event.
- Receive a booking confirmation and reference.
- View personal bookings.
- Cancel eligible bookings before the event starts.

### Administrator Features

- Access a dedicated administrator dashboard.
- View total events, upcoming events, bookings, tickets sold and available seats.
- Create, edit and delete events.
- Add seats to existing events.
- Search, filter, sort and paginate events.
- View all bookings.

Registration does not create an administrator account. Administrative operations are protected by server-side authorization.

## Features

### Customer

- Browse and search events.
- Filter by category, date range and price.
- View event details and available seats.
- Book multiple tickets, subject to availability.
- JWT-based authentication.
- Booking confirmation with a unique booking reference.
- View and cancel eligible bookings.
- Booking is disabled for sold-out events and events that have already started.

### Administrator

- Dashboard overview with event and booking statistics.
- Manage events with search, filtering, sorting and pagination.
- Create, edit and delete events.
- Add seats to an event.
- View all bookings.
- Server-side role-based authorization.

## Business Rules and Data Integrity

| Business Rule | Implementation |
|---|---|
| Unique event code | Database unique constraint with validation errors on create and update. |
| Ticket count | Must be a whole number of at least one and cannot exceed available seats. |
| No past events | Events whose date and time have passed cannot be booked. |
| Booking record | Stores user, event, ticket count, total price, booking time and status. |
| Price consistency | The booking stores the ticket price at the time of booking. |
| Cancellation | Only the booking owner can cancel, only before the event starts, and a booking cannot be cancelled twice. |
| Seat restoration | Seats are returned once when a valid cancellation succeeds. |
| Concurrent booking protection | Booking, cancellation and adding seats use database transactions and row-level locking (`SELECT ... FOR UPDATE`) to protect event inventory against concurrent requests. |

### Preventing Double Booking and Overbooking

Evently uses PostgreSQL transactions and row-level locking to protect event inventory.

Before processing a booking, the backend locks the relevant event row, checks the remaining seat availability and creates the booking within the transaction. This prevents concurrent requests from independently reading the same available inventory and overselling tickets.

Cancellation and seat additions also use locking and transactional updates to maintain inventory consistency.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express 5, TypeScript, Zod, Helmet, CORS |
| Database | PostgreSQL 16 |
| ORM | Prisma 7 |
| Authentication | JWT, bcryptjs |
| Testing | Vitest, Supertest, React Testing Library, Playwright-based browser checks |
| Deployment | Vercel (frontend), Render (API and database) |

## API Documentation

**Base URL:** https://evently-backend-pt3i.onrender.com/

**Health Check:** https://evently-backend-pt3i.onrender.com/health

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Public |
| GET | `/api/events/search` | Public |
| GET | `/api/events/:id` | Public |
| POST | `/api/events/:id/book` | Authenticated customer |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |
| GET | `/api/bookings/me` | Authenticated customer |
| POST | `/api/bookings/:id/cancel` | Booking owner |
| GET | `/api/admin/overview` | Admin |
| GET | `/api/admin/events` | Admin |
| GET | `/api/admin/bookings` | Admin |

Event-reading endpoints are public so visitors can browse before registering. Booking, customer bookings, administrator views and event modifications require the appropriate authentication and authorization.

API errors follow a consistent structure:

```json
{
  "error": {
    "message": "Error description",
    "fields": {}
  }
}
```

For complete endpoint details, request examples and response formats, see `docs/API.md`.

## Running Locally

### Prerequisites

- Node.js 22.12 or later
- Docker Desktop
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Vanishagupta18/Evently.git
cd Evently
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

### 3. Configure and Start the Backend

```bash
cd backend
copy .env.example .env
```

Edit `backend/.env` and configure:

- `JWT_SECRET` – use a secret of at least 32 characters.
- `ADMIN_EMAIL` – administrator email.
- `ADMIN_PASSWORD` – administrator password.
- `DEMO_ADMIN_EMAIL` and `DEMO_ADMIN_PASSWORD` – optional reviewer administrator credentials. Set both or neither.

The database URL in `.env.example` is configured for the Docker PostgreSQL database.

Install dependencies and run migrations:

```bash
npm ci
npx prisma migrate deploy
npm run db:seed
npm run dev
```

The backend API runs at `http://localhost:4000`.

The seed command creates the administrator, optional demo administrator and sample events.

### 4. Start the Frontend

Open another terminal:

```bash
cd frontend
npm ci
npm run dev
```

The frontend runs at `http://localhost:5173`.

For local administrator access, use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values configured in the backend environment.

## Testing

### Backend Tests

```bash
cd backend
npm test
```

Backend tests run against a PostgreSQL test database.

### Frontend Tests

```bash
cd frontend
npm test
```

If the `evently_test` database does not exist, create it using:

```bash
docker compose exec db psql -U evently -c "CREATE DATABASE evently_test"
```

### Reported Test Results

See `test-reports/` and `docs/TESTING.md` for the test output and details.

- Backend: 148 tests passing, approximately 94% statement coverage.
- Frontend: 77 tests passing.
- Scripted browser checks: 22 customer checks and 33 administrator/access checks passing.

The project includes automated backend and frontend tests, API integration tests and browser-level checks.

## Screenshots

Application screenshots are available in the `screenshots/` directory.

| Screen | Description |
|---|---|
| Discovery | Event discovery and search |
| Event Details | Event information and ticket booking |
| Confirmation | Booking confirmation |
| My Bookings | Customer booking management |
| Admin Overview | Administrator dashboard |
| Manage Events | Event management |
| Add Event | Create a new event |
| Add Seats | Add inventory to an event |

Mobile screenshots are available in `screenshots/m-*.png`.

## Project Structure

```text
Evently/
├── backend/           Express API, Prisma schema, migrations and tests
├── frontend/          React application and frontend tests
├── docs/              API.md, TESTING.md, DEPLOYMENT.md
├── test-reports/      Test output and browser-check reports
├── screenshots/       Application screenshots
├── prompts/           Unedited Claude conversation records available for this project
├── design-reference/  UI design references
└── README.md
```

## Deployment

The frontend is deployed on Vercel, while the backend API and PostgreSQL database are hosted on Render.

For deployment configuration, environment variables, database migrations and demo administrator setup, refer to `docs/DEPLOYMENT.md`.

## Notes and Limitations

- The application does not currently send email notifications.
- Event times are stored in UTC with an IANA timezone.
- Deleting an event is implemented as a soft delete. Existing bookings are retained, and the event is removed from discovery.
- Seed event images are original illustrations served from `frontend/public/events`.

## My AI Usage

### Tools Used

- **Claude (Anthropic):** Used through the Claude app for AI-assisted development, implementation guidance, debugging and problem-solving.
- **ChatGPT (OpenAI):** Used for technical explanations, reviewing implementation approaches, problem-solving and development assistance.
- **Google Stitch:** Used to create UI/UX design references for the application.
- **Google Search:** Used for technical research and consulting documentation.

### How I Used AI

**Planning:** Used AI assistance to understand the assessment requirements, explore implementation approaches and discuss the application architecture, data model and business rules before implementation.

**Backend Development:** Used AI assistance while developing authentication, event management, bookings, cancellation, seat management and administrator APIs. This included exploring implementation approaches and generating or improving code and tests.

**Frontend Development:** Used Google Stitch for design references and AI assistance during the development of React screens and components.

**Debugging:** Used AI assistance to investigate development and deployment issues, including npm TLS problems on Windows, Prisma database connection issues and seed configuration problems.

**Testing and Verification:** Used AI assistance to understand test cases and troubleshoot failures. I ran automated backend and frontend tests, checked API behavior and manually verified customer and administrator workflows.

**Deployment and Documentation:** Used AI assistance while preparing deployment instructions, reviewer demo access, test documentation and project documentation.

### My Personal Contribution

I was responsible for defining the project requirements and making key implementation decisions. I planned the customer and administrator workflows, including event management, ticket booking, cancellation, role-based access and the prevention of double booking. I also participated in decisions around the database structure, API behavior and application architecture.

I used AI-generated suggestions as a starting point rather than accepting them blindly. I reviewed the generated code, checked whether the implementation matched the business requirements, ran automated tests, tested APIs using Postman and manually verified the application's customer and administrator workflows.

I also investigated development and deployment errors, evaluated suggested fixes and verified the results before merging changes.

For the UI, I used Google Stitch to create design references and reviewed the resulting implementation against the intended user experience. I remained responsible for reviewing the final application and deciding which changes were appropriate.

### Reflection

AI tools significantly accelerated development by helping me explore implementation approaches, generate initial code, create test cases, understand errors and troubleshoot deployment issues. They were particularly useful for speeding up repetitive tasks and exploring solutions to technical problems.

However, I learned that AI-generated code cannot be accepted without understanding and verification. I had to review suggestions against the application's requirements, make decisions about business logic and investigate issues when generated solutions did not work as expected.

Important engineering decisions included handling concurrent bookings, preventing overbooking, enforcing role-based access and maintaining data consistency during booking and cancellation.

I verified the implementation by running automated backend and frontend tests, checking API behavior, manually testing customer and administrator workflows and checking the deployed application.

If I were to build Evently again, I would strengthen my test-first discipline from the beginning by consistently following the Red-Green-Refactor cycle, improve my understanding of database concurrency and authorization, and document technical decisions more systematically throughout development.

This project taught me that using AI effectively is not simply about generating code. It is about understanding, reviewing, testing and taking responsibility for the final implementation.

### AI Conversation Records

Unedited Claude conversation records available for this project are included in the `prompts/` folder.

Every AI-assisted commit includes a `Co-authored-by` trailer where applicable.

---

**Developed as a full-stack event ticket booking project for the Incubyte Software Craftsperson Apprenticeship assessment.**