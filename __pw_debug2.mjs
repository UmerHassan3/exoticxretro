import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
page.on("pageerror", (err) => console.log("[pageerror]", String(err)));

await page.goto("http://127.0.0.1:3000/login", { timeout: 60000 });
await page.fill('input[name="email"]', "admin@test.local");
await page.fill('input[name="password"]', "TestPassword123!");
await page.click('button[type="submit"]');
await page.waitForURL(/new-accounts/, { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(1000);

const btn = page.getByRole('button', { name: 'Add Account', exact: true });
console.log("button count:", await btn.count());
await btn.click({ timeout: 10000 });
await page.waitForTimeout(1000);
console.log("dialog count after click (existing Add Account dialog):", await page.locator('[role="dialog"]').count());
await page.screenshot({ path: "shots/debug-existing-dialog.png", fullPage: true });

await browser.close();
