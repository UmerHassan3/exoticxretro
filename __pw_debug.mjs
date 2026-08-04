import { chromium } from "playwright";
import fs from "node:fs";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
page.on("console", (msg) => console.log("[console]", msg.type(), msg.text()));
page.on("pageerror", (err) => console.log("[pageerror]", String(err)));
page.on("requestfailed", (req) => console.log("[reqfailed]", req.url(), req.failure()?.errorText));

await page.goto("http://127.0.0.1:3000/login", { timeout: 60000 });
await page.fill('input[name="email"]', "admin@test.local");
await page.fill('input[name="password"]', "TestPassword123!");
await page.click('button[type="submit"]');
await page.waitForURL(/new-accounts/, { timeout: 15000 }).catch(() => {});

await page.goto("http://127.0.0.1:3000/number-management");
await page.waitForSelector("text=Number Management", { timeout: 15000 });

const btn = page.getByRole('button', { name: 'Add Numbers', exact: true });
console.log("button count:", await btn.count());
console.log("button visible:", await btn.isVisible());
console.log("button enabled:", await btn.isEnabled());

await btn.click({ timeout: 10000 });
console.log("clicked");
await page.waitForTimeout(1000);
console.log("dialog count after click:", await page.locator('[role="dialog"]').count());
await page.screenshot({ path: "shots/debug-after-click.png", fullPage: true });

const html = await page.content();
fs.writeFileSync("shots/debug-page.html", html);

await browser.close();
