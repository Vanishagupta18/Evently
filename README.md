# Evently — Event Ticket Booking Platform

**Live Demo:** https://evently-frontend-swart.vercel.app/  
**Backend API:** https://evently-backend-pt3i.onrender.com/  
**GitHub Repository:** https://github.com/Vanishagupta18/Evently

Evently is a full-stack event ticket booking application where users can discover events, book tickets, and manage their bookings. Administrators can manage events, monitor bookings, and manage seat availability.

## Live Application

### Customer Access
1. Open the [Evently website](https://evently-frontend-swart.vercel.app/).
2. Browse available events without logging in.
3. Register for an account or log in.
4. View event details and book tickets.
5. Visit **My Bookings** to view or cancel bookings.

### Administrator Access
Open the [Admin Login Page](https://evently-frontend-swart.vercel.app/admin/login).

Use the dedicated demo administrator credentials below:

- **Email:** `demo-admin@evently.example`
- **Password:** `ADD YOUR NEW DEMO PASSWORD HERE`

After logging in, you can access the Admin Dashboard.

*Note: These credentials must belong to a dedicated demo account created in the deployed database. Do not use personal credentials.*

## Features

### Customer
- Browse and search events.
- Filter events by category, date, and price.
- View event details and available seats.
- Register and log in securely.
- Book tickets and receive a booking reference.
- View booking history.
- Cancel bookings before an event starts.

### Administrator
- View dashboard statistics.
- Create, edit, and delete events.
- Add seats to existing events.
- Search, filter, sort, and paginate event listings.
- View and manage event bookings.
- Access protected administrator routes.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, TypeScript, Vite |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcryptjs |
| Testing | Vitest, Playwright |
| Deployment | Vercel, Render |

## Run Locally

### Prerequisites
- Node.js 22.12 or later
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Vanishagupta18/Evently.git
cd Evently
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

### 3. Configure and start the backend

```bash
cd backend
copy .env.example .env
```

Add your database URL, JWT secret, admin email, and admin password to `backend/.env`.

Then run:

```bash
npm ci
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Backend runs at `http://localhost:4000`.

### 4. Start the frontend

Open a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Testing

Run backend tests:

```bash
cd backend
npm test
```

Run frontend tests:

```bash
cd frontend
npm test
```

Additional testing information is available in `docs/TESTING.md`.

## Project Structure

```text
Evently/
├── backend/
│   ├── prisma/
│   ├── src/
│   └── tests/
├── frontend/
│   ├── public/
│   ├── src/
│   └── tests/
├── docs/
└── README.md
```

## API

- API Base URL: https://evently-backend-pt3i.onrender.com/
- Health Check: https://evently-backend-pt3i.onrender.com/health

## AI Usage

AI assistance was used during development for implementation support, debugging, and documentation. The project code, tests, and final behavior were reviewed during development. Relevant AI interaction records are provided separately in the `prompts/` directory.

---

**Developed as a full-stack event booking project for the Incubyte Software Craftsperson Apprenticeship assessment.**