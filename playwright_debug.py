from pathlib import Path
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent
url = base.joinpath('booking.html').as_uri() + '?id=RM-101'

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    page = browser.new_page()
    page.on('console', lambda msg: print(f'CONSOLE {msg.type}: {msg.text}'))
    page.on('pageerror', lambda exc: print(f'PAGEERROR: {exc}'))

    page.goto(url)
    page.wait_for_selector('form[data-booking-form]')
    page.wait_for_timeout(1000)
    print('ROOM_OPTIONS:', page.evaluate("Array.from(document.querySelectorAll('select[name=roomId] option')).map(o => ({value:o.value, text:o.textContent.trim()}))"))
    print('SELECTED_ROOM_VALUE:', page.evaluate("document.querySelector('select[name=roomId]').value"))
    print('SUMMARY_TEXT:', page.evaluate("document.querySelector('[data-booking-summary]').textContent.trim().slice(0,120)"))
    page.fill('input[name="fullName"]', 'Test User')
    page.fill('input[name="email"]', 'testuser@example.com')
    page.fill('input[name="phone"]', '+1234567890')
    page.fill('input[name="checkIn"]', '2030-01-10')
    page.fill('input[name="checkOut"]', '2030-01-13')
    page.select_option('select[name="roomId"]', 'RM-101')
    page.fill('input[name="guests"]', '2')
    page.fill('textarea[name="requests"]', 'No special requests.')
    print('FORM_VALUES:', page.evaluate("Object.fromEntries(new FormData(document.querySelector('form[data-booking-form]')).entries())"))
    page.click('button[type="submit"]')
    page.wait_for_timeout(1000)
    print('MODAL_CLASS:', page.evaluate("document.getElementById('confirmation-modal').className"))
    print('MODAL_OPEN:', page.evaluate("document.getElementById('confirmation-modal').classList.contains('open')"))
    print('ERROR_MESSAGES:', page.evaluate("Array.from(document.querySelectorAll('.error-msg')).map(el => el.textContent.trim()).filter(Boolean)"))
    browser.close()