"""Real-browser regression check of the customer journey, on desktop and mobile widths.

Needs the API (port 4000) and the built website on port 4173 (`npm run build && npx vite preview --port 4173`) with the
sample events seeded (`npm run db:seed`). Safe to repeat: every run registers a new customer.

    python3 -I test-reports/e2e-customer-check.py
"""
import re
import sys
import time

from playwright.sync_api import sync_playwright

WEB, API = 'http://localhost:4173', 'http://localhost:4000'
RUN = str(int(time.time()))[-7:]
EMAIL, PASSWORD = f'clara.{RUN}@example.test', 'correct-horse'
results, problems = [], []


def check(name, ok, detail=''):
    results.append(bool(ok))
    print(('PASS  ' if ok else 'FAIL  ') + name + (f'  [{detail}]' if detail and not ok else ''))


def watch(page):
    page.on('pageerror', lambda e: problems.append('page error: ' + str(e)))
    page.on('console', lambda m: problems.append('console: ' + m.text) if m.type == 'error' else None)
    page.on('response', lambda r: problems.append(f'{r.status} {r.url}') if r.status >= 500 else None)
    page.on('requestfailed', lambda r: problems.append('request failed: ' + r.url))


with sync_playwright() as p:
    browser = p.chromium.launch()
    api = p.request.new_context(base_url=API)
    page = browser.new_context(viewport={'width': 1440, 'height': 900}).new_page()
    watch(page)

    # Registration and discovery
    page.goto(WEB + '/register')
    page.fill('input[autocomplete=name]', 'Clara Vance')
    page.fill('input[type=email]', EMAIL)
    for field in page.query_selector_all('input[autocomplete=new-password]'):
        field.fill(PASSWORD)
    page.click('button:has-text("Create Account")')
    page.wait_for_selector('text=Upcoming events')
    check('registration signs the new customer in and shows events', page.get_by_text('Clara Vance').count() >= 1)
    page.wait_for_selector('article img')
    page.wait_for_timeout(1200)
    check('event pictures load', page.evaluate("[...document.querySelectorAll('article img')].every(i => i.complete && i.naturalWidth > 0)"))
    check('customer sees no admin button', page.get_by_role('banner').first.get_by_role('link', name='Admin Dashboard').count() == 0)

    # Search and filter
    total = page.locator('article').count()
    page.fill('input[type=search]', 'jazz')
    page.wait_for_timeout(900)
    check('search narrows the list', 1 <= page.locator('article').count() < total)
    page.fill('input[type=search]', '')
    page.select_option('select >> nth=0', 'Craft & Workshops')
    page.wait_for_timeout(900)
    check('category filter narrows the list', 1 <= page.locator('article').count() < total)
    page.get_by_role('button', name='Reset Filters').click()
    page.wait_for_timeout(900)
    check('reset restores the full list', page.locator('article').count() == total)

    # Event details, quantity rules, booking
    card = page.locator('article', has_text='Candlelight')
    event_id = card.get_by_role('link', name='Book').get_attribute('href').split('/events/')[1].split('#')[0]
    before = api.get(f'/api/events/{event_id}').json()['event']
    card.get_by_role('link', name='Book').click()
    page.wait_for_selector('#book')
    check('details page shows the picture and description', page.locator('img').count() >= 1 and page.locator('text=About this experience').count() == 1)
    page.fill('#ticket-qty', '0')
    check('quantity 0 is rejected', page.get_by_text('Invalid ticket quantity').count() == 1)
    page.fill('#ticket-qty', str(before['seatsAvailable'] + 1))
    check('more tickets than seats is rejected', page.get_by_text('Insufficient seats available').count() == 1)
    page.fill('#ticket-qty', '1')
    page.get_by_role('button', name='Increase quantity').click()
    page.get_by_role('button', name='Increase quantity').click()
    check('quantity stepper and total update', page.input_value('#ticket-qty') == '3' and page.get_by_test_id('total').inner_text() == f'${before["price"] * 3:,.2f}', page.get_by_test_id('total').inner_text())
    page.get_by_role('button', name='Book Tickets').click()
    page.wait_for_selector('text=Booking reference')
    reference = page.locator('text=Booking reference').locator('xpath=following-sibling::*').first.inner_text()
    check('booking reference is shown', len(reference.strip()) >= 4, reference)
    booking_id = re.search(r'/bookings/(\d+)/confirmation', page.url).group(1)
    after = api.get(f'/api/events/{event_id}').json()['event']
    check('available seats fell by exactly the tickets booked', after['seatsAvailable'] == before['seatsAvailable'] - 3, f'{before["seatsAvailable"]} -> {after["seatsAvailable"]}')
    page.screenshot(path='screenshots/05-confirmation.png', full_page=True)

    # My bookings, details, cancellation
    page.get_by_role('link', name='View My Bookings').click()
    page.wait_for_selector('text=Cancel Booking')
    check('My Bookings lists the booking as confirmed', page.get_by_text('Confirmed').count() >= 1)
    page.screenshot(path='screenshots/06-my-bookings.png', full_page=True)
    with page.expect_response(lambda r: '/cancel' in r.url):
        page.get_by_role('button', name='Cancel Booking').first.click()
        page.get_by_role('button', name='Yes, Cancel Booking').click()
    page.wait_for_timeout(800)
    check('cancelled booking is marked cancelled and cannot be cancelled again', page.get_by_text('Cancelled').count() >= 1 and page.get_by_role('button', name='Cancel Booking').count() == 0)
    restored = api.get(f'/api/events/{event_id}').json()['event']
    check('seats are restored exactly once', restored['seatsAvailable'] == before['seatsAvailable'], f'{restored["seatsAvailable"]} vs {before["seatsAvailable"]}')
    token = page.evaluate("JSON.parse(localStorage.getItem('evently.session')).token")
    again = api.post(f'/api/bookings/{booking_id}/cancel', headers={'Authorization': f'Bearer {token}'})
    check('cancelling a second time is refused by the API', again.status in (400, 409), str(again.status))
    page.goto(f'{WEB}/bookings/{booking_id}/confirmation')
    page.wait_for_selector('text=This booking was cancelled')
    check('booking details page shows the cancelled booking', True)

    # Sold-out event
    page.goto(WEB + '/')
    page.wait_for_selector('article img')
    sold = page.locator('article', has_text='Sold out').first
    check('sold-out card has its Book button disabled', sold.count() == 1 and sold.get_by_role('button', name='Book').count() == 1 and sold.get_by_role('button', name='Book').is_disabled())
    sold.locator('a').first.click()
    page.wait_for_selector('#book')
    check('sold-out details page offers no booking', page.get_by_role('button', name='Sold Out').is_disabled())

    # Log out and back in
    page.get_by_role('button', name='Logout').first.click()
    page.wait_for_selector('text=Admin Access')
    page.goto(WEB + '/login')
    page.fill('input[type=email]', EMAIL)
    page.fill('input[type=password]', PASSWORD)
    page.click('button:has-text("Login")')
    page.wait_for_selector('text=Upcoming events')
    check('logging out and back in works', page.get_by_text('Clara Vance').count() >= 1)

    # Phone-sized screen
    phone = browser.new_context(viewport={'width': 390, 'height': 844}).new_page()
    watch(phone)
    phone.goto(WEB + '/login')
    phone.fill('input[type=email]', EMAIL)
    phone.fill('input[type=password]', PASSWORD)
    phone.click('button:has-text("Login")')
    phone.wait_for_selector('article img')
    phone.wait_for_timeout(1200)
    check('on a phone, pictures load and nothing overflows sideways', phone.evaluate("[...document.querySelectorAll('article img')].every(i => i.complete && i.naturalWidth > 0)") and phone.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
    phone.screenshot(path='screenshots/m-discovery.png')

    check('no page errors, console errors, failed requests or 5xx responses', not problems, '; '.join(problems[:5]))
    browser.close()

print(f'\n{sum(results)} of {len(results)} checks passed')
sys.exit(0 if all(results) else 1)
