
from playwright.sync_api import sync_playwright
import json

def verify_ui():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        # 1. Verify Register Page UI
        print("Navigating to register page...")
        page.goto("http://localhost:9002/register")
        page.wait_for_selector('text=Create an Account')
        page.wait_for_selector('text=SmartSplit')
        print("Register page loaded.")
        page.screenshot(path="verification/register_page.png")

        # 2. Verify Login Page UI
        print("Navigating to login page...")
        page.goto("http://localhost:9002/login")
        page.wait_for_selector('text=Welcome Back')
        page.wait_for_selector('text=SmartSplit')
        print("Login page loaded.")
        page.screenshot(path="verification/login_page.png")

        # 3. Verify Dashboard UI (Mocked Auth)
        print("Navigating to dashboard with mocked auth...")

        # Inject localStorage
        user_data = json.dumps({"name": "Test User", "email": "test@example.com"})

        # We need to set localStorage before the page logic runs or reload
        page.goto("http://localhost:9002/login") # Go somewhere first

        page.evaluate(f"""
            localStorage.setItem('token', 'fake-token');
            localStorage.setItem('user', '{user_data}');
        """)

        page.goto("http://localhost:9002/dashboard")

        # Check if dashboard loaded
        try:
            page.wait_for_selector('text=Hello, Test User', timeout=5000)
            print("Dashboard loaded successfully with mocked data.")
            page.screenshot(path="verification/dashboard_page.png")
        except Exception as e:
            print(f"Dashboard failed to load: {e}")
            page.screenshot(path="verification/dashboard_failed.png")

        browser.close()

if __name__ == "__main__":
    verify_ui()
