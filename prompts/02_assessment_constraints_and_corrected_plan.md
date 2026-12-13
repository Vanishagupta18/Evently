# 02 Assessment Constraints And Corrected Plan

> Verbatim excerpt from the supplied text; source lines 217–345.

Your inspection is good. Before implementation, I want to finalize a few decisions.
Please make the following corrections:

Follow the original Incubyte assessment PDF as the authority for all business rules. Do not introduce additional restrictions that aren't specified.
Remove the proposed 48-hour free cancellation rule. Cancellation must be permitted only before the event starts, by the booking owner, and a booking cannot be cancelled twice.
Remove the proposed maximum of 10 tickets per order. Ticket quantity must be a whole number of at least one and must not exceed available seats.
Do not assume US Pacific timezone simply because sample venues are located there. Propose a consistent timezone strategy and explain it before implementation.
Future dates for seed events are acceptable because the current date is December 2026.
Do not claim that confirmation emails are sent unless an actual email service is implemented.
For event deletion, follow the required DELETE endpoint while preserving historical booking records. Explain the database relationship and deletion strategy before implementation.
Event capacity must never be reduced below the number of tickets already booked.
Use the existing project scaffold structure:
frontend/
backend/
design-reference/
prompts/
screenshots/
test-reports/
docs/
Do not request GitHub repository access. I am starting a fresh repository and will manage GitHub myself.
Follow the assessment's exact AI co-author attribution requirements. Do not assume an unverified co-author email address.
Implement the mandatory assessment requirements before introducing any additional features.

Development expectations
I want to understand the engineering decisions, not just receive generated code.
For each major module:

Explain its purpose and architecture.
Identify edge cases.
Write tests before implementation.
Explain test failures.
Implement the minimum solution.
Refactor after tests pass.
Provide complete source files with their exact paths.

Do not generate the entire project at once.
Next task
Please revise your architecture and implementation plan based on these corrections and the attached original assessment PDF.
Do not start coding yet. I want to approve the corrected plan first.               I'm attaching the official assessment specification because I want to use it as the reference for verifying functional requirements.
I have already reviewed the requirements and understand the overall objective.
I don't want you to simply convert the assessment into code or independently make implementation decisions.
I want to work through the engineering decisions with you, understand the reasoning behind them, and implement the system incrementally.
Please use the document only to verify the exact requirements and identify constraints.
For each major feature, help me understand the expected behaviour, possible edge cases, design alternatives and testing approach before implementation.
Do not add business rules that are not specified in the assessment.
I will review and validate the implementation myself.

I've read all four pages. The brief changes my earlier plan in a few important ways. Nothing has been coded, and the choices below are proposals for you to accept or change.

Where the brief and the designs conflict
Brief says	Stitch shows	My proposal
Event endpoints are Protected, including list and search	A public homepage	Require login. Visitors to / go to /login.
A Book button on each event, disabled if sold out or started	Only "View Details"	Make the card button "Book", opening the booking panel. The title and image still open details.
No ticket limit, no cancellation window, no email	"Max 10", "48 hours", "sent a copy"	Remove the limit and email claims. Say "Cancel any time before the event starts".
No description field	Description marked required	Keep it, but optional.

The brief also has no endpoint for a single event, admin overview or all bookings. I propose adding GET /api/events/:id, which the details, edit and seat screens need. Screens 7 (Overview) and 12 (Admin Bookings) come after the mandatory work.

Architecture
frontend/          React, TypeScript, Tailwind, Router, Axios
backend/           Express, TypeScript, Prisma, PostgreSQL
  src/modules/     auth, events, bookings
  src/middleware/  authentication, admin role, errors
  tests/
design-reference/  the Stitch export, unchanged
docs/  prompts/  screenshots/  test-reports/

Requests flow from route to controller (HTTP and validation) to service (business rules) to Prisma. Services receive a clock, so tests can control "now". I don't have your scaffold files here, so upload them if those folders already contain anything.

Time zones
Store each event start as one absolute instant in UTC (timestamptz).
Send ISO 8601 with an offset through the API.
Enter and display in the browser's local zone, with the zone shown (for example, "IST").
Compare on the server only. At or after the start time, booking and cancelling are both rejected.
Date filters: the browser turns the chosen days into exact start and end instants.

The limitation is that a viewer abroad sees their own time, not the venue's. Showing venue time needs a time zone field on every event, which the brief doesn't ask for.

Deletion

User 1 → many Booking many ← 1 Event

DELETE /api/events/:id sets deletedAt instead of removing the row. The booking's foreign key uses Restrict, so history can't be wiped by accident.

Deleted events disappear from list, search and booking.
They still appear in My Bookings.
Their bookings stay confirmed, and owners can still cancel before the start.

Cancelling them automatically would break "only the user who made a booking can cancel it". Blocking deletion would add a rule the brief doesn't have.

Capacity and concurrency

The brief only names "seats available". To enforce your capacity rule, I propose also storing capacity, so booked seats equal capacity - seatsAvailable. The alternative, adding up bookings each time, avoids a second number but makes safe updates harder.

Booking, cancelling, adding seats and changing capacity each use a conditional update inside a transaction. Two people can't take the last seat, and one booking can't return its seats twice.

Implementation sequence

Each step explains behavior, edge cases and alternatives first. After you agree: failing tests, minimum code, refactor.

Scaffold, test tools, design tokens and shared components
Register and login, with screens 3 and 4
Create, update and delete events, including unique codes
List and search, with screen 1 and the visual comparison
Booking, with screens 2 and 6
My Bookings and cancellation, with screen 5
Add seats and admin screens 8–11
Screens 7 and 12
README, screenshots and test report
Commits and AI history

The brief's format, with two empty lines before the trailer:

feat: add user registration endpoint


Co-authored-by: Claude <AI@users.noreply.github.com>

I kept the brief's address exactly and changed only the name. It looks like a template, and I haven't checked which GitHub account it would link to. This replaces the address I suggested earlier. Git normally collapses double blank lines, so commit with --cleanup=verbatim.

prompts/ matters: it needs every session, including this one, unedited. A summary can get the submission rejected, so export or paste it yourself. The "My AI Usage" reflection should also be in your own words.

Decisions I need from you
Conflicts: do you accept the four proposals in the table and the extra GET endpoint?
Design: do you accept the time zone, deletion and capacity approaches?
Admins: create them with a seed script, with registration always making ordinary users?
Commits: I suggest you commit on your machine, using files and messages I give you for each red, green and refactor step. Does that suit you?

Smaller gaps in the brief, such as password length, event code letter case, category values and whether search includes past events, we'll settle at the start of their module. If you approve, I'll begin step 1 with its explanation, still before any code.
