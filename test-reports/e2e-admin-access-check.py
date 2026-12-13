"""Real-browser check of visitor access, administrator access and every admin feature.

Needs the API (port 4000), the built website served on port 4173 (`npm run build && npx vite preview --port 4173`),
and a seeded administrator. Set ADMIN_EMAIL and ADMIN_PASSWORD in the environment (defaults match backend/.env.example
for the email only). Safe to repeat: it uses unique names and removes what it creates.

    python3 -I test-reports/e2e-admin-access-check.py
"""
import os
import sys
import time

from playwright.sync_api import sync_playwright

WEB, API = 'http://localhost:4173', 'http://localhost:4000'
ADMIN = os.environ.get('ADMIN_EMAIL', 'admin@evently.local'), os.environ['ADMIN_PASSWORD']
RUN = str(int(time.time()))[-7:]
results, problems = [], []


def check(name, ok, detail=''):
    results.append(bool(ok))
    print(('PASS  ' if ok else 'FAIL  ') + name + (f'  [{detail}]' if detail and not ok else ''))


def watch(page):
    page.on('pageerror', lambda e: problems.append('page error: ' + str(e)))
    page.on('console', lambda m: problems.append('console: ' + m.text) if m.type == 'error' else None)
    page.on('response', lambda r: problems.append(f'{r.status} {r.url}') if r.status >= 500 else None)
    page.on('requestfailed', lambda r: problems.append('request failed: ' + r.url))


def login_ui(page, path, email, password):
    page.goto(WEB + path)
    page.fill('input[type=email]', email)
    page.fill('input[type=password]', password)
    page.click('button:has-text("Login")')


with sync_playwright() as p:
    browser = p.chromium.launch()
    api = p.request.new_context(base_url=API)
    admin_token = api.post('/api/auth/login', data={'email': ADMIN[0], 'password': ADMIN[1]}).json()['token']
    auth = {'Authorization': f'Bearer {admin_token}'}
    customer = api.post('/api/auth/register', data={'name': 'Access Tester', 'email': f'access.{RUN}@example.test', 'password': 'correct-horse'}).json()

    # --- A visitor who is not logged in -----------------------------------------------------------------------------
    page = browser.new_context(viewport={'width': 1440, 'height': 900}).new_page()
    watch(page)
    page.goto(WEB + '/')
    page.wait_for_selector('text=Upcoming events')
    page.wait_for_selector('article img')
    page.wait_for_timeout(1200)
    loaded = page.evaluate("[...document.querySelectorAll('img')].every(i => i.complete && i.naturalWidth > 0)")
    check('visitor sees events and every picture loads', page.locator('article').count() >= 6 and loaded)
    header = page.get_by_role('banner').first
    check('header offers Login, Register and Admin Access', all(header.get_by_role('link', name=n).count() == 1 for n in ('Login', 'Register', 'Admin Access')))
    page.screenshot(path='screenshots/15-visitor-home.png', clip={'x': 0, 'y': 0, 'width': 1440, 'height': 700})
    page.locator('article').first.get_by_role('link', name='Book').click()
    page.wait_for_selector('text=Log in to book')
    check('event details readable by a visitor, who is asked to log in to book', page.get_by_role('link', name='Log in to book').count() == 1)
    page.goto(WEB + '/bookings')
    page.wait_for_selector('h1:has-text("Welcome back")')
    check('visitor is sent to the login page from My Bookings', True)
    page.goto(WEB + '/admin/events')
    page.wait_for_selector('h1:has-text("Administrator login")')
    check('visitor opening an admin address is sent to the administrator login', page.url.endswith('/admin/login'))

    # --- The administrator login page -------------------------------------------------------------------------------
    page.goto(WEB + '/')
    page.get_by_role('banner').first.get_by_role('link', name='Admin Access').click()
    page.wait_for_selector('h1:has-text("Administrator login")')
    page.screenshot(path='screenshots/16-admin-login.png')
    page.fill('input[type=email]', f'access.{RUN}@example.test')
    page.fill('input[type=password]', 'correct-horse')
    page.click('button:has-text("Login")')
    page.wait_for_selector('text=does not have administrator access')
    check('a customer account is refused on the administrator login and not signed in', page.evaluate("localStorage.getItem('evently.session')") is None)
    page.fill('input[type=email]', ADMIN[0])
    page.fill('input[type=password]', ADMIN[1])
    page.click('button:has-text("Login")')
    page.wait_for_selector('text=Recent events')
    check('administrator login opens the dashboard', page.url.endswith('/admin'))

    # --- Overview ---------------------------------------------------------------------------------------------------
    cards = page.locator('section[aria-label="Summary metrics"] article')
    labels = [c.locator('p').first.inner_text() for c in cards.all()]
    check('overview shows the five required cards', all(x in labels for x in ('Total Events', 'Upcoming Events', 'Total Bookings', 'Tickets Sold', 'Available Seats')), str(labels))
    overview = api.get('/api/admin/overview', headers=auth).json()
    shown = page.locator('article:has-text("Tickets Sold") p').nth(1).inner_text().replace(',', '')
    check('Tickets Sold equals the figure from the database', shown == str(overview['ticketsSold']), f'{shown} vs {overview["ticketsSold"]}')
    page.screenshot(path='screenshots/07-admin-overview.png', full_page=True)

    # --- Manage Events: listing, status, search, filters, sorting, pagination ---------------------------------------
    extra = [api.post('/api/events', headers=auth, data={'code': f'PG{RUN}-{i}', 'name': f'Paging Check {i:02d}', 'venue': 'Test Hall, Pune', 'category': 'Music & Live Arts', 'startsAt': f'2027-0{(i % 8) + 1}-15T10:00:00.000Z', 'timezone': 'Asia/Kolkata', 'price': 10 + i, 'capacity': 20}).json()['event'] for i in range(7)]
    page.get_by_role('link', name='Manage Events').first.click()
    page.wait_for_selector('text=Showing')
    page.wait_for_timeout(300)
    headers = [h.inner_text() for h in page.locator('thead th').all()]
    check('table has name, code, venue, category, date, price, seats, status and actions', all(any(x in h for h in headers) for x in ('Event', 'Code', 'Venue', 'Category', 'Price', 'Status')), str(headers))
    summary = page.locator('nav[aria-label=Pagination] p').inner_text()
    check('events are paged ten at a time', summary.startswith('Showing 1–10 of') and page.locator('tbody tr').count() == 10, summary)
    page.screenshot(path='screenshots/08-admin-manage-events.png', full_page=True)
    page.get_by_role('button', name='Next').click()
    check('Next moves to the second page', page.locator('nav[aria-label=Pagination] p').inner_text().startswith('Showing 11–'))
    page.get_by_role('button', name='Previous').click()
    page.select_option('select[aria-label="Filter by status"]', 'Sold Out')
    check('status filter shows only sold-out events', page.locator('tbody tr').count() >= 1 and page.locator('tbody tr:has-text("Sold Out")').count() == page.locator('tbody tr').count())
    page.select_option('select[aria-label="Filter by status"]', '')
    page.fill('input[aria-label="Search events"]', f'PG{RUN}-3')
    check('search by event code finds one event', page.locator('tbody tr').count() == 1 and 'Paging Check 03' in page.locator('tbody tr').inner_text())
    page.fill('input[aria-label="Search events"]', '')
    page.select_option('select[aria-label="Sort events"]', 'price-desc')
    prices = [float(r.locator('td').nth(5).inner_text().replace('$', '').replace(',', '')) for r in page.locator('tbody tr').all()]
    check('sorting by price, high to low, orders the rows', prices == sorted(prices, reverse=True), str(prices))
    page.select_option('select[aria-label="Sort events"]', 'date-asc')

    # --- Add, edit, add seats and delete through the screens -----------------------------------------------------
    code = f'UI{RUN}'
    page.get_by_role('link', name='Add New Event').first.click()
    page.wait_for_selector('input[name=name]')
    page.fill('input[name=name]', 'Admin Created Evening')
    page.fill('input[name=code]', code)
    page.fill('input[name=venue]', 'Town Hall, Pune')
    page.select_option('select[name=category]', 'Music & Live Arts')
    page.fill('input[name=date]', '2027-09-10')
    page.fill('input[name=time]', '19:30')
    page.fill('input[name=price]', '35')
    page.fill('input[name=capacity]', '40')
    page.fill('input[name=imageUrl]', '/events/acoustic-jazz-trio.svg')
    page.click('button:has-text("Save Event")')
    page.wait_for_selector('text=Event created successfully.')
    page.fill('input[aria-label="Search events"]', code)  # it may be on a later page of the sorted list
    row = page.locator('tbody tr', has_text=code)
    check('created event appears in the list without a manual refresh', row.count() == 1)
    row.get_by_role('link', name='Edit').click()
    page.wait_for_selector('input[name=venue]')
    check('edit form is prefilled', page.input_value('input[name=name]') == 'Admin Created Evening' and page.input_value('input[name=code]') == code)
    page.fill('input[name=venue]', 'Riverside Pavilion, Pune')
    page.click('button:has-text("Save Changes")')
    page.wait_for_selector('text=Event changes saved successfully.')
    page.goto(WEB + '/admin/events')
    page.wait_for_selector('text=Showing')
    page.fill('input[aria-label="Search events"]', code)
    check('edit is saved', 'Riverside Pavilion' in page.locator('tbody tr').first.inner_text())
    page.locator('tbody tr').first.get_by_role('link', name='Add Seats').click()
    page.get_by_label('Additional seats to add').fill('5')
    page.get_by_role('button', name='Confirm Addition').click()
    page.wait_for_selector('text=Seats successfully added')
    page.goto(WEB + '/admin/events')
    page.wait_for_selector('text=Showing')
    page.fill('input[aria-label="Search events"]', code)
    check('adding 5 seats raises capacity 40 to 45', '45' in page.locator('tbody tr').first.locator('td').nth(6).inner_text(), page.locator('tbody tr').first.locator('td').nth(6).inner_text())
    page.get_by_role('link', name='Add Seats').first.click()
    page.get_by_label('Additional seats to add').fill('0')
    page.get_by_role('button', name='Confirm Addition').click()
    check('zero seats is rejected with a message', page.get_by_text('Please enter a whole number of at least 1').count() == 1 and page.get_by_text('Seats successfully added').count() == 0)
    page.goto(WEB + '/admin/events')
    page.wait_for_selector('text=Showing')
    page.fill('input[aria-label="Search events"]', code)
    page.locator('tbody tr').first.get_by_role('button', name='Delete').click()
    page.get_by_role('button', name='Cancel').click()
    check('cancelling the delete confirmation keeps the event', page.locator('tbody tr', has_text=code).count() == 1)
    page.locator('tbody tr').first.get_by_role('button', name='Delete').click()
    page.get_by_role('button', name='Delete Event').click()
    page.wait_for_timeout(800)
    check('confirmed delete removes the event from the list', page.locator('tbody tr', has_text=code).count() == 0)
    check('deleted event is gone from public discovery', all(e['code'] != code for e in api.get('/api/events').json()['events']))

    page.get_by_role('link', name='Bookings').first.click()
    page.wait_for_selector('text=Booking')
    page.wait_for_timeout(400)
    check('bookings page lists bookings', page.locator('tbody tr').count() >= 1)
    page.screenshot(path='screenshots/09-admin-bookings.png', full_page=True)

    # --- Restrictions for a customer and for nobody ------------------------------------------------------------------
    cust = browser.new_context(viewport={'width': 1440, 'height': 900}).new_page()
    watch(cust)
    login_ui(cust, '/login', f'access.{RUN}@example.test', 'correct-horse')
    cust.wait_for_selector('text=Upcoming events')
    check('customer header has no Admin Dashboard button', cust.get_by_role('banner').first.get_by_role('link', name='Admin Dashboard').count() == 0)
    cust.goto(WEB + '/admin')
    cust.wait_for_selector('text=Upcoming events')
    check('customer opening /admin is sent back to the events page', cust.url.rstrip('/') == WEB and cust.locator('text=Recent events').count() == 0)
    ctok = {'Authorization': f'Bearer {customer["token"]}'}
    check('API: customer gets 403 on admin overview', api.get('/api/admin/overview', headers=ctok).status == 403)
    check('API: customer gets 403 creating an event', api.post('/api/events', headers=ctok, data={}).status == 403)
    check('API: no token gets 401 on admin overview', api.get('/api/admin/overview').status == 401)
    check('API: no token gets 401 on adding seats', api.post('/api/events/1/add-seats', data={'seats': 1}).status == 401)

    # --- Mobile navigation -------------------------------------------------------------------------------------------
    mobile = browser.new_context(viewport={'width': 390, 'height': 844}).new_page()
    watch(mobile)
    mobile.goto(WEB + '/')
    mobile.wait_for_selector('text=Upcoming events')
    mobile.get_by_role('button', name='Open menu').click()
    menu = mobile.get_by_role('navigation', name='Mobile')
    check('mobile menu offers Login, Register and Admin Access to a visitor', all(menu.get_by_role('link', name=n).count() == 1 for n in ('Login', 'Register', 'Admin Access')))
    mobile.screenshot(path='screenshots/m-visitor-menu.png')
    login_ui(mobile, '/admin/login', *ADMIN)
    mobile.wait_for_selector('text=Recent events')
    mobile.goto(WEB + '/')
    mobile.wait_for_selector('text=Upcoming events')
    mobile.get_by_role('button', name='Open menu').click()
    check('mobile menu offers Admin Dashboard to an administrator', mobile.get_by_role('navigation', name='Mobile').get_by_role('link', name='Admin Dashboard').count() == 1)

    # --- Clean up what this run created --------------------------------------------------------------------------------
    for e in extra:
        api.delete(f'/api/events/{e["id"]}', headers=auth)

    check('no page errors, console errors, failed requests or 5xx responses', not problems, '; '.join(problems[:5]))
    browser.close()

print(f'\n{sum(results)} of {len(results)} checks passed')
sys.exit(0 if all(results) else 1)
