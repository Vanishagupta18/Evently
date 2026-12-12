import sys, time
RUN=str(int(time.time()))[-7:]  # unique per run, so the script can be repeated on the same database
from playwright.sync_api import sync_playwright
B='http://localhost:4173'; S='/home/claude/work/repo/screenshots'
with sync_playwright() as p:
    br=p.chromium.launch()
    errors=[]
    def page(w=1440,h=900):
        c=br.new_context(viewport={'width':w,'height':h}); pg=c.new_page()
        pg.on('pageerror',lambda e:errors.append(str(e))); return pg
    pg=page()
    pg.goto(B+'/'); pg.wait_for_url('**/login'); pg.screenshot(path=f'{S}/03-login.png')
    pg.click('text=Create an account'); pg.fill('input[autocomplete=name]','Clara Vance')
    pg.fill('input[type=email]','clara.'+RUN+'@example.test')
    for i in pg.query_selector_all('input[autocomplete=new-password]'): i.fill('correct-horse')
    pg.screenshot(path=f'{S}/04-register.png'); pg.click('button:has-text("Create Account")')
    pg.wait_for_selector('text=Upcoming events'); pg.wait_for_timeout(800); pg.screenshot(path=f'{S}/01-discovery.png',full_page=True)
    pg.fill('input[type=search]','jazz'); pg.wait_for_timeout(900); print('jazz cards',pg.locator('article').count())
    pg.fill('input[type=search]',''); pg.wait_for_timeout(600)
    pg.locator('article',has_text='Candlelight').get_by_role('link',name='Book').click()
    pg.wait_for_selector('#book'); pg.wait_for_timeout(500); pg.screenshot(path=f'{S}/02-event-details.png',full_page=True)
    pg.fill('#ticket-qty','99'); pg.screenshot(path=f'{S}/02b-insufficient.png')
    pg.fill('#ticket-qty','3'); pg.click('button:has-text("Book Tickets")')
    pg.wait_for_selector('text=Your tickets are confirmed'); pg.screenshot(path=f'{S}/06-confirmation.png')
    pg.goto(B+'/bookings'); pg.wait_for_selector('text=Cancel Booking'); pg.screenshot(path=f'{S}/05-my-bookings.png',full_page=True)
    pg.click('text=Cancel Booking'); pg.wait_for_selector('text=Cancel this booking?'); pg.screenshot(path=f'{S}/05b-cancel-dialog.png')
    with pg.expect_response(lambda r: '/cancel' in r.url) as resp:
        pg.click('text=Yes, Cancel Booking')
    print('cancel API status',resp.value.status); pg.wait_for_timeout(600)
    print('cancel buttons left',pg.get_by_role('button',name='Cancel Booking').count())
    pg.goto(B+'/admin'); pg.wait_for_url(B+'/'); print('customer blocked from admin ok')
    sm=page(390,844); sm.goto(B+'/login'); sm.screenshot(path=f'{S}/m-login.png')
    ad=page(); ad.goto(B+'/login'); ad.fill('input[type=email]','admin@evently.local'); ad.fill('input[type=password]','local-demo-password'); ad.click('button:has-text("Login")')
    ad.wait_for_selector('text=Recent events'); ad.wait_for_timeout(500); ad.screenshot(path=f'{S}/07-admin-overview.png',full_page=True)
    for path,name,wait in [('/admin/events','08-manage-events','Add New Event'),('/admin/events/new','09-add-event','Save Event'),('/admin/events/1/edit','10-edit-event','Save Changes'),('/admin/events/1/seats','11-add-seats','Confirm Addition'),('/admin/bookings','12-admin-bookings','Booking Reference')]:
        ad.goto(B+path); ad.wait_for_selector(f'text={wait}'); ad.wait_for_timeout(400); ad.screenshot(path=f'{S}/{name}.png',full_page=True)
    ad.goto(B+'/admin/events/new'); ad.fill('input[name=name]','E2E Gala'); ad.fill('input[name=code]','e2e-'+RUN); ad.fill('input[name=venue]','Hall, Pune')
    ad.select_option('select[name=category]','Concert'); ad.fill('input[name=date]','2027-06-01'); ad.fill('input[name=time]','18:00'); ad.select_option('select[name=timezone]','Asia/Calcutta')
    ad.fill('input[name=price]','25'); ad.fill('input[name=capacity]','10'); ad.click('button:has-text("Save Event")'); ad.wait_for_selector('text=Event created successfully.')
    ad.goto(B+'/admin/events/new'); ad.fill('input[name=name]','Dup'); ad.fill('input[name=code]','E2E-'+RUN); ad.fill('input[name=venue]','x'); ad.select_option('select[name=category]','Concert'); ad.fill('input[name=date]','2027-06-01'); ad.fill('input[name=time]','18:00'); ad.fill('input[name=price]','1'); ad.fill('input[name=capacity]','1'); ad.click('button:has-text("Save Event")')
    ad.wait_for_selector('text=already exists'); print('duplicate code shown ok')
    print('page errors',errors); br.close()
