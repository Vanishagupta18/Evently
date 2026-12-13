# 01 Design Inspection And Initial Plan

> Verbatim excerpt from the supplied text; source lines 135–210.

I stopped when you declined the repository listing. I haven't run anything since, and no project code exists. This report comes from reading all 13 files in the ZIP.

Repository: my working folder had no project files, and I haven't looked at your GitHub repositories.

1. The 12 screens
#	Screen (folder)	Proposed route	Main content
1	event_discovery	/	Hero with search, filter bar, 3-column event grid, empty state, footer
2	event_details_booking	/events/:id	7/5 split: image and details, booking panel with quantity and total
3	login	/login	Centered 440px card, password toggle, error banner
4	register	/register	Centered 460px card, four validated fields
5	my_bookings	/bookings	Booking rows, cancel dialog, success, loading and empty states
6	booking_confirmation	/bookings/:id/confirmation	580px card with reference and order summary
7	admin_overview	/admin	Four metric cards, recent events table
8	manage_events	/admin/events	Search, category filter, table, delete dialog
9	add_event	/admin/events/new	Two-column form
10	edit_event	/admin/events/:id/edit	Prefilled form with delete
11	add_seats	/admin/events/:id/seats	Current and updated seat preview
12	admin_bookings	/admin/bookings	Seven-column bookings table
2. Design system and components
Colors: forest #253C35, ivory #F7F6F1, white surfaces, border #E7E4DC, amber #D9A66C, plus success, error and warning sets.
Type: DM Sans for the interface, Playfair Display for editorial headings, Material Symbols for icons.
Shape and spacing: 4–12px radii, 4–64px spacing scale, borders instead of shadows, light mode only.
Layout: 1200px customer container, 68px header, 240px admin sidebar, 64px admin header.

Reusable components:

Basics: Button, TextField, PasswordField, Select, Textarea, Badge, Alert, Icon
Containers: Card, DataTable, ConfirmDialog, EmptyState, Skeleton
Layouts: CustomerHeader, Footer, AuthLayout, AdminLayout
Features: EventCard, EventFilters, BookingPanel, BookingRow, MetricCard, EventForm (shared by Add and Edit)

The design system file points to components/*.html, but those files aren't in the ZIP. I'd take component styles from the 12 screens. The ZIP also has no image files: the event photos are remote Google links, and I haven't tested whether I can download them.

3. Proposed architecture
evently/
  client/                React, TypeScript, Vite, Tailwind v3
    src/
      api/               Axios instance and typed calls
      auth/              context, protected and admin routes
      components/        ui/ and layout/
      features/          events/, bookings/, admin/
      pages/             customer/ and admin/
      lib/               date, money, validation
    public/images/
  server/                Express, TypeScript
    prisma/              schema, migrations, seed
    src/
      modules/           auth/, events/, bookings/, admin/
      middleware/        JWT, admin role, validation, errors
    tests/

Tailwind v3 lets me carry over the Stitch config almost unchanged. To prevent overbooking, seats are reduced by a conditional update inside a database transaction. Event codes get a unique database constraint.

4. Implementation sequence
Scaffold both apps, test tools and Git.
Set up design tokens and shared components.
Build the homepage and compare it with the Stitch HTML at 375, 768 and 1440px.
Build the events API test-first, then connect the homepage.
Authentication, then Login and Register.
Booking and cancellation rules, with concurrency tests, then screens 2, 5 and 6.
Admin APIs, then screens 7–12.
Final checks: full test run, responsive pass and README.
Decisions for you

These are my recommendations where the designs conflict with a working app:

Demo controls: remove "State preview", "View:" and "Preview invalid credentials". The same states will come from real data.
Past dates: every sample event is in October or November 2026, which has passed. I'd move the seed events to future dates and leave the date filters empty by default.
Event images: Add and Edit have no image field. I'd show a plain muted placeholder for new events.
Promises in the text: I'd enforce "48-hour free cancellation" and "Max 10 per order" on the server. I'd remove the claim that a confirmation email was sent.
Deleting events: use soft delete, so bookings are kept as the dialog says.
Seats: treat Edit's "Total Available Seats" as total capacity, never lower than seats already booked.
Mobile menus: several screens have a missing or non-working menu. I'd use the same working one everywhere.
Time zone: treat event times as US Pacific, since the sample venues are there.
Before I start
Please share the assessment brief. I only have your summary, so I can't confirm its business rules or attribution format. Unless it says otherwise, commits will end with Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>.
