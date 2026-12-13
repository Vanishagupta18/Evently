# 08 Admin Accessibility And Reviewer Experience

> Verbatim excerpt from the supplied text; source lines 893–944.

i have run the previous project but did not find admin , how to get to admin,

There is no separate admin sign-up or login page. Admin is a role on a normal account, and only the seeded account has it. If you registered through the website, you got a customer account, and customers can't see or open the admin area.

Step 1. Make sure the admin account exists. In PowerShell:

powershell
cd D:\Evently-Final\backend
npm run db:seed

It should say the admin and sample events were created or already exist. It reads ADMIN_EMAIL and ADMIN_PASSWORD from your .env.

Step 2. Log out, then sign in at http://localhost:5173/login with your seeded admin account. From your .env screenshot, that's:

Email: admin@evently.local
Password: Admin@123

The login should send you straight to the admin dashboard at http://localhost:5173/admin. If you land on the customer page instead, use the Organizer Portal link in the top navigation. It only appears for admins.

If login fails or you still don't see it:

"Email or password is incorrect" usually means the seed hasn't run, or ADMIN_PASSWORD in .env was changed after the first seed. Tell me which one applies and I'll give the exact fix.
If you only see customer pages when logged in as admin, the API (npm run dev in backend) may not be running. Check that http://localhost:4000 shows Route not found.

Tell me what the seed prints and what happens when you log in.

organizing portal is at bottom, listen i am doing assessment to get shortlisted in internship , if someone want to go through my website will find difficulty , fix

You're right: an admin lands on the customer page and the only way into the admin area is a footer link. I'll add a clearly visible Admin Dashboard link in the header for admins only. First I'll look at the header code.

Admins now see a dark Admin Dashboard button in the top header, next to their name, and it opens the dashboard. It also appears in the mobile menu and is hidden from customers. I renamed the footer link from "Organizer Portal" to "Admin Dashboard" to match.

Checked: the new frontend tests pass (49/49), the typecheck and build are clean, and I confirmed the button on desktop and mobile in a real browser. I wrote the test first and watched it fail before adding the button.

Not tested: I haven't run this on your Windows machine, only in my own environment.

For reviewers: I added a "Reviewing the app" section at the top of the README. It says to register for a customer account and to log in with the seeded admin account for the dashboard. Registering on the site never creates an admin. Reviewers who clone your repo need to run npm run db:seed with their own ADMIN_PASSWORD, so if you want them to log in without setup, tell them which credentials to use in your submission email.

To apply this on your machine (your last Evently-final.zip and bundle are now outdated, so use these):

powershell
cd D:\Evently-final
git fetch "$env:USERPROFILE\Downloads\evently.bundle" main
git merge --ff-only FETCH_HEAD
git log --oneline -8

The git merge --ff-only step only works if your copy still matches my earlier commits. Paste the output if it complains. Then push with git push yourself. The browser will pick up the change after npm run dev restarts in frontend.

Evently final
ZIP
Evently
BUNDLE
