# Evently API

Base path `/api`. JSON in and out. Every endpoint except register and login needs
`Authorization: Bearer <token>`. Errors look like
`{ "error": { "message": "…", "fields": { "name": "…" } } }` (`fields` only for validation).

Times are ISO 8601 with an offset in requests, and UTC (`...Z`) in responses.

| Method and path | Access | Purpose |
|---|---|---|
| POST `/auth/register` | public | Create a customer. Body `name, email, password` (min 8). Returns `{ token, user }`. A `role` in the body is ignored. |
| POST `/auth/login` | public | Body `email, password`. 401 for any bad credential. |
| GET `/events` | user | Upcoming, non-deleted events, soonest first. |
| GET `/events/search` | user | Same, filtered by `q` (name or venue), `name`, `venue`, `category`, `from`/`to` (YYYY-MM-DD, venue-local, inclusive), `minPrice`, `maxPrice`. |
| GET `/events/:id` | user | One event. 404 if missing or deleted. |
| POST `/events` | admin | Create. Body `code, name, venue, category, startsAt, timezone, price, capacity, description?`. 409 on duplicate code. |
| PUT `/events/:id` | admin | Partial update. 409 if capacity < booked tickets, or code taken. |
| DELETE `/events/:id` | admin | Soft delete (204). Bookings are kept. |
| POST `/events/:id/add-seats` | admin | Body `{ seats }` (whole number ≥ 1). Raises capacity and availability. |
| POST `/events/:id/book` | user | Body `{ tickets }` (whole number ≥ 1, ≤ available). 409 if sold out or started. |
| GET `/bookings/me` | user | The caller's bookings, newest first, with `canCancel`. |
| GET `/bookings/:id` | owner | One booking. 403 for others. |
| POST `/bookings/:id/cancel` | owner | Cancel before the event starts. 409 if already cancelled or started. Returns the seats. |
| GET `/admin/overview`, `/admin/events`, `/admin/bookings` | admin | Read-only views for the admin screens. `/admin/overview` returns `totalEvents, categories, totalBookings, ticketsSold, bookingsLast7Days, upcomingEvents, upcomingNext30Days, availableSeats, totalCapacity`. `ticketsSold` counts confirmed bookings only. |

## Design decisions

- **Seats:** `seatsAvailable + confirmed tickets = capacity`. Booking, cancelling, adding seats
  and changing capacity lock the event row (`SELECT … FOR UPDATE`), and a database CHECK
  keeps `0 ≤ seatsAvailable ≤ capacity`.
- **Time:** stored as UTC `timestamptz`. Each event keeps its venue's IANA zone; the UI shows
  times as at the venue, and date filters use the venue's calendar date.
- **Deletion:** soft (`deletedAt`). Foreign keys are `RESTRICT`. Deleted events vanish from
  listing, search and booking; owners still see and can cancel their bookings. The code stays reserved.
- **Price:** copied into `totalPrice` at booking time, so later price edits do not alter history.
- **Roles:** the first admin comes from `npm run db:seed`. The role is read from the database on each request.
