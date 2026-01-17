
from playwright.sync_api import sync_playwright

def verify_dashboard():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        # 1. Register a new user
        print("Navigating to register page...")
        page.goto("http://localhost:9002/register")
        page.wait_for_selector('input[name="name"]')

        print("Filling registration form...")
        page.fill('input[name="name"]', 'Test User')
        page.fill('input[name="email"]', 'test@example.com')
        page.fill('input[name="password"]', 'password123')

        print("Submitting registration...")
        page.click('button[type="submit"]')

        # Wait for redirection to login
        page.wait_for_url("**/login")
        print("Redirected to login page.")

        # 2. Login
        print("Filling login form...")
        page.fill('input[name="email"]', 'test@example.com')
        page.fill('input[name="password"]', 'password123')

        print("Submitting login...")
        page.click('button[type="submit"]')

        # Wait for redirection to dashboard
        page.wait_for_url("**/dashboard")
        print("Redirected to dashboard.")

        # 3. Verify Dashboard
        page.wait_for_selector('text=Hello, Test User')
        print("Dashboard loaded successfully.")

        # Take screenshot
        page.screenshot(path="verification/dashboard_verified.png")
        print("Screenshot saved to verification/dashboard_verified.png")

        browser.close()

if __name__ == "__main__":
    verify_dashboard()
