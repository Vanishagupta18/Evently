# 06 Windows Installation And Database Troubleshooting

> Verbatim excerpt from the supplied text; source lines 572–835.

I'm trying to install the Evently backend dependencies on Windows 11.
Environment:

Node.js: v22.18.0
npm: 10.9.3
OS: Windows 11
Project: Evently
Backend: Express 5, TypeScript, Prisma 7, PostgreSQL

Problem:
npm ci repeatedly fails with:
ERR_SSL_DECRYPTION_FAILED_OR_BAD_RECORD_MAC
What I've verified:

npm ping succeeds.
curl.exe -I https://registry.npmjs.org/ returns HTTP 200.
Downloading the Express tarball directly using curl succeeds.
npm registry is https://registry.npmjs.org/.
npm proxy and https-proxy are both null.
npm cache verify completed successfully.
I retried with --prefer-online --fetch-retries=0 --fetch-timeout=120000; it still failed.
The error occurs while fetching the Prisma-related package @prisma/config.

Please diagnose the actual TLS/download issue on Windows. Inspect the existing package-lock.json and dependency versions before proposing changes.
Important constraints:

Do not downgrade Prisma or change dependency versions unnecessarily.
Do not disable SSL verification.
Do not delete package-lock.json.
Do not change application code to work around a network problem.
Give me exact PowerShell commands one step at a time.
Preserve reproducible installation with npm ci.

I'll start with what the lockfile says about @prisma/config and its dependencies.

The lockfile is not the cause. @prisma/config is pinned at 7.10.1 and resolves to the standard registry.npmjs.org URL, as does every other entry, with sha512 integrity hashes. The tarball is tiny (4 files, 43 KB), so size and timeouts aren't the problem either. No version change is needed, and I won't suggest one.

BAD_RECORD_MAC means encrypted data was corrupted in transit. Your checks show the registry works for curl.exe, which uses Windows' own TLS and a single connection. npm uses Node's OpenSSL and about 15 parallel connections, so the likely culprits are these (ranked from a distance, since I can't reproduce your network):

Security software that scans HTTPS traffic (antivirus web shield, VPN, corporate filter) and breaks long-lived or parallel Node connections.
A network adapter or Wi-Fi driver issue that corrupts some TCP segments, which would explain why the failure is random.

Step 1. This tells us whether Node itself fails on that exact package when no npm is involved. Run it from any folder:

powershell
node -e "(async()=>{for(let i=1;i<=10;i++){try{const r=await fetch('https://registry.npmjs.org/@prisma/config/-/config-7.10.1.tgz');const b=await r.arrayBuffer();console.log(i,'ok',b.byteLength)}catch(e){console.log(i,'FAIL',e.cause?.code||e.message)}}})()"

Please paste the output, which will be ten lines.

If some lines say FAIL: the problem is Node's TLS path on your machine, so security software or the adapter is the cause. Step 2 will be to test with VPN and antivirus web-scanning paused, and I'll give the exact commands.
If all ten say ok: the problem is npm's parallelism. Step 2 will be npm ci --maxsockets=1, which keeps the lockfile and versions untouched.

All ten downloads passed, so Node's TLS works with the registry for a single connection. Your verbose log adds two things:

Slow parallel requests: every request in the failing run took 9–13 seconds (12862ms, 13189ms), and the failure hit @prisma/config after 9.5 seconds. Single requests are fast, so the connection degrades under parallel load.
No retries: your --fetch-retries=0 flag turns one corrupted TLS record into a fatal error. npm's default is several retries, so that flag is working against you.

The cause is probably the same two suspects as before (security software or the network adapter), and parallelism is what exposes it. It is not the lockfile or Prisma.

Step 2. Run this in D:\Evently-Final\backend. It uses one connection at a time, restores the default retries, and keeps the lockfile and versions untouched:

powershell
npm ci --maxsockets=1 --fetch-retries=5 --fetch-timeout=120000

It will be slower, with 300 packages and one connection at a time, possibly a few minutes. Please paste the final lines. If it still fails, tell me whether you run a VPN or antivirus with web or HTTPS scanning, because the next step is to test with those paused.

Compacted conversation
Pasted text.txt
Pasted text.txt

i provide you all things, give the steps to fix this problem , i have to run this project steps

Step 2 failed with a single connection, so parallel load is not the cause. The error is BAD_RECORD_MAC, meaning the encrypted data was corrupted in transit. Your Node fetch loop works because it uses a different HTTP client, and npm's client reuses long-lived TLS connections. Something on your machine or network (antivirus HTTPS scanning, a VPN, or the network driver) is mangling TLS 1.3 traffic. Your lockfile, Prisma version and code are fine.

Step 3. Force TLS 1.2 for this PowerShell window only. Certificate verification stays on, and nothing in the project changes:

powershell
cd D:\Evently-Final\backend
$env:NODE_OPTIONS = "--tls-max-v1.2"
npm ci

Please paste the last lines. If it succeeds, undo the setting:

powershell
Remove-Item Env:NODE_OPTIONS

If Step 3 still fails, try these in order:

Pause your antivirus web or HTTPS shield and turn off any VPN, then rerun npm ci.
Connect to your phone's hotspot and rerun npm ci. If that works, the problem is your Wi-Fi or router, not your PC.
Rerun npm ci a few times. Each run keeps the packages it downloaded and checks them against the lockfile hashes, so a flaky connection gets further each time.

After npm ci succeeds, your Docker database is already healthy, so the remaining steps are these. Run them one at a time:

powershell
# in D:\Evently-Final\backend
# 1. Open .env and set JWT_SECRET (32+ random characters), ADMIN_EMAIL and ADMIN_PASSWORD
notepad .env

# 2. Create the tables
npx prisma migrate deploy

# 3. Create the admin and sample events
npm run db:seed

# 4. Start the API (leave this window open)
npm run dev

Then open a second terminal for the frontend:

powershell
cd D:\Evently-Final\frontend
npm ci
npm run dev

The app opens at http://localhost:5173. If the frontend npm ci hits the same TLS error, use the same NODE_OPTIONS setting there.

Your GitHub push worked (50dae46..c983b71), so the code is safely on GitHub.

npm ci succeeded: 335 packages were added and the Prisma client was generated. The first attempt failed with a cipher error and the retry went through, so your connection is still flaky and may need a retry on the next download. The 3 high-severity warnings come from a dependency of Prisma. Don't run npm audit fix --force, because it would downgrade Prisma.

Your .env is correct. The admin login will be admin@evently.local / Admin@123. Keep that JWT_SECRET out of screenshots and don't reuse it in production.

Step 4. Create the database tables. This is the one step I couldn't test on my side, so please paste the full output. Stay in the same PowerShell window so NODE_OPTIONS is still set:

powershell
cd D:\Evently-Final\backend
npx prisma migrate deploy

You should see Applying migration 20261211000000_init and All migrations have been successfully applied. If it fails with a TLS or download error, run it again once, because that is the same network glitch.

The credentials in your .env match docker-compose.yml exactly (evently / evently), so the .env is not the problem. The usual cause is a second PostgreSQL on your Windows machine, an older native install, also listening on port 5432. Prisma then connects to that one instead of the Docker container, and it rejects the password.

Step 5. Run both commands in PowerShell and paste the output. The first checks whether the container accepts the login. The second shows which programs are listening on port 5432.

powershell
cd D:\Evently-Final
docker compose exec db psql -U evently -d evently -c "select current_user;"
Get-NetTCPConnection -LocalPort 5432 -State Listen | ForEach-Object { "{0}  pid={1}  {2}" -f $_.LocalAddress, $_.OwningProcess, (Get-Process -Id $_.OwningProcess).ProcessName }

How to read the result:

If the first command prints evently, the container is fine.
If the second command lists a process other than com.docker.backend, wslrelay or docker, such as postgres, that is the competing server. I'll then give you the single command to fix it.

That explains it. Your Docker database is fine (current_user returned evently), but a Windows PostgreSQL (postgres, pid 8736) holds port 5432, so Prisma reaches that one and gets rejected.

You have two options:

Stop the Windows PostgreSQL while you work on Evently. This changes nothing in the project, and you can restart it later.
Move Evently's Docker database to port 5433. This changes docker-compose.yml, .env, .env.example and the README, and I'd have to give you each edit.

I recommend the first, unless you use that Windows PostgreSQL for other work.

Step 6. Find the service name. This command needs no admin rights:

powershell
Get-Service | Where-Object { $_.Name -like "*postgres*" } | Select-Object Name, Status, StartType

Paste the output and I'll give you the exact stop command. It must run in PowerShell opened with "Run as administrator", and I'll also give you the command to restart your Docker database afterwards.

tell me proper steps

Your Windows PostgreSQL service is postgresql-x64-18, and it is set to start automatically. Follow these steps in order.

1. Stop the Windows PostgreSQL. Open a new PowerShell with "Run as administrator" (Start menu, type PowerShell, right-click, Run as administrator) and run:

powershell
Stop-Service postgresql-x64-18

Optional: this stops it from starting again on every reboot, and you can undo it later with -StartupType Automatic:

powershell
Set-Service postgresql-x64-18 -StartupType Manual

2. Restart the Docker database. In your normal VS Code terminal:

powershell
cd D:\Evently-Final
docker compose restart db

3. Check that port 5432 now belongs to Docker:

powershell
Get-NetTCPConnection -LocalPort 5432 -State Listen | ForEach-Object { "{0}  pid={1}  {2}" -f $_.LocalAddress, $_.OwningProcess, (Get-Process -Id $_.OwningProcess).ProcessName }

It should show com.docker.backend or wslrelay, not postgres. If it still says postgres, stop here and paste the output.

4. Create the tables:

powershell
cd D:\Evently-Final\backend
npx prisma migrate deploy

You should see All migrations have been successfully applied.

5. Create the admin user and sample events:

powershell
npm run db:seed

6. Start the API and leave this terminal open:

powershell
npm run dev

7. Start the frontend. Open a second terminal:

powershell
cd D:\Evently-Final\frontend
npm ci
npm run dev

If the frontend npm ci hits the TLS error again, run $env:NODE_OPTIONS = "--tls-max-v1.2" first and retry once or twice.

Then open http://localhost:5173 and log in as admin@evently.local / Admin@123.

If you didn't do the optional step 1 command, your Windows PostgreSQL will start again after a reboot. Run the Stop-Service command again before working on Evently.

Please paste the output of steps 3 and 4.

The backend is running. The browser at localhost:4000 shows {"error":{"message":"Route not found"}}, which is the expected reply for the API root, since the API only serves /api/... routes.

The frontend npm ci hit the same TLS error because this terminal does not have the TLS 1.2 setting. Run this in that terminal and retry:

powershell
cd D:\Evently-Final\frontend
$env:NODE_OPTIONS = "--tls-max-v1.2"
npm ci

If it fails with a TLS or cipher error, run npm ci again. Your first backend attempt failed once and the second run passed. Each run keeps what it already downloaded, so a retry gets further.

When it finishes, start the frontend:

powershell
npm run dev

Then open http://localhost:5173. Please paste the output if anything fails.

why problem is occuring ,

The cause is corrupted encrypted data. Both errors you've seen, BAD_RECORD_MAC and CIPHER_OPERATION_FAILED, mean the same thing. npm received bytes from the registry, but they failed the integrity check on the encrypted connection. The data was damaged between the registry and npm.

It is intermittent, so it is not your project or the registry. The backend install failed once and then passed, and the frontend is now failing the same way. Your Node download test and curl also work. A few small downloads usually get through. An install of 300+ packages is long enough to hit a bad moment.

I can't see inside your machine, so I can't name the exact cause. These are the usual ones on Windows, most likely first:

Antivirus or VPN scanning HTTPS traffic. Examples are an antivirus "web shield", Quick Heal, Kaspersky or Windows Defender network protection.
A faulty Wi-Fi driver or router. This is common on laptops.
A slow or unstable connection. Your earlier log showed 9–13 second responses.

The fix that keeps your setup and lockfile unchanged is to retry automatically. npm keeps every package it downloads and checks each one against the lockfile hash, so each attempt gets further. This command repeats npm ci until it succeeds, up to 10 times:

powershell
cd D:\Evently-Final\frontend
$env:NODE_OPTIONS = "--tls-max-v1.2"
for ($i=1; $i -le 10; $i++) { npm ci; if ($LASTEXITCODE -eq 0) { break } }

When it finishes without an error, start the frontend:

powershell
npm run dev

If it fails all 10 times, the next test is a phone hotspot. If npm ci works there, your Wi-Fi or router is the cause. If it still fails on the hotspot, the cause is on your PC, and I'll walk you through pausing your antivirus and VPN.
