# 03 User Approved Architecture And Tdd

> Verbatim excerpt from the supplied text; source lines 347–422.

I've reviewed your revised plan against the assessment requirements. I approve the proposed architecture and implementation sequence with the following decisions:
1. Assessment conflicts

Require authentication for protected event listing, searching and details.
Keep the Book action on event cards and open the event details booking panel.
Remove the invented 48-hour cancellation rule and maximum ticket limit.
Make event description optional.
Add GET /api/events/:id for retrieving an individual event.
Architecture decisions
Use UTC timestamps in the database and ISO 8601 timestamps in APIs.
Store the venue's IANA timezone where appropriate and display event times consistently.
Use soft deletion for events so historical bookings remain intact.
Deleted events must disappear from event discovery and must not accept new bookings.
Existing customers must retain access to their bookings and cancellation rights.
Store both capacity and seatsAvailable, maintaining consistency through safe database transactions.
Admin accounts
Create the initial admin through a database seed script.
Public registration must always create an ordinary customer.
Never allow customers to assign themselves an admin role.
Hash passwords and protect all admin endpoints.
Git and TDD
I will manage Git commits locally.
Follow genuine Red-Green-Refactor development.
Provide meaningful commit messages.
Follow the exact AI co-author attribution instructions in the assessment.
Do not invent an unverified AI email address.
Additional testing expectations
Pay particular attention to concurrent booking requests, insufficient seats, duplicate event codes, authorization, booking ownership, double cancellation and inventory restoration.
Implementation
I approve your proposed implementation sequence.
Use the existing Evently project scaffold with frontend/, backend/, design-reference/, prompts/, screenshots/, test-reports/ and docs/.
Do not introduce unnecessary features before completing the mandatory requirements.
For each module, explain the engineering reasoning, write tests first, implement incrementally and provide complete source files with their exact paths.
Start with Step 1
Begin with the project scaffold, dependency selection, development environment and design tokens.
Before generating files, explain the setup and why each dependency is needed. Then provide the implementation in manageable batches that I can save and run locally.

Starting Step 1. I'll check which tools and package versions are available first, so the setup I explain is one I can actually run.

Two things stand out: npm's latest tag for Prisma points to a release candidate, and several tools have very new major versions. I'll pin stable releases and test them here.

I've reviewed your revised plan against the assessment requirements. I approve the proposed architecture and implementation sequence with the following decisions:
1. Assessment conflicts

Require authentication for protected event listing, searching and details.
Keep the Book action on event cards and open the event details booking panel.
Remove the invented 48-hour cancellation rule and maximum ticket limit.
Make event description optional.
Add GET /api/events/:id for retrieving an individual event.
Architecture decisions
Use UTC timestamps in the database and ISO 8601 timestamps in APIs.
Store the venue's IANA timezone where appropriate and display event times consistently.
Use soft deletion for events so historical bookings remain intact.
Deleted events must disappear from event discovery and must not accept new bookings.
Existing customers must retain access to their bookings and cancellation rights.
Store both capacity and seatsAvailable, maintaining consistency through safe database transactions.
Admin accounts
Create the initial admin through a database seed script.
Public registration must always create an ordinary customer.
Never allow customers to assign themselves an admin role.
Hash passwords and protect all admin endpoints.
Git and TDD
I will manage Git commits locally.
Follow genuine Red-Green-Refactor development.
Provide meaningful commit messages.
Follow the exact AI co-author attribution instructions in the assessment.
Do not invent an unverified AI email address.
Additional testing expectations
Pay particular attention to concurrent booking requests, insufficient seats, duplicate event codes, authorization, booking ownership, double cancellation and inventory restoration.
Implementation
I approve your proposed implementation sequence.
Use the existing Evently project scaffold with frontend/, backend/, design-reference/, prompts/, screenshots/, test-reports/ and docs/.
Do not introduce unnecessary features before completing the mandatory requirements.
For each module, explain the engineering reasoning, write tests first, implement incrementally and provide complete source files with their exact paths.
Start with Step 1
Begin with the project scaffold, dependency selection, development environment and design tokens.
