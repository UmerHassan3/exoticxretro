import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
page.on("response", (res) => {
  if (res.status() >= 400) console.log("[bad response]", res.status(), res.url());
});
page.on("requestfailed", (req) => console.log("[reqfailed]", req.url(), req.failure()?.errorText));
page.on("pageerror", (err) => console.log("[pageerror]", String(err)));

await page.goto("http://127.0.0.1:3000/login", { timeout: 60000 });
await page.waitForTimeout(2000);

// Check whether React actually hydrated: does the login form's client validation work?
const reactRoot = await page.evaluate(() => {
  const el = document.querySelector("#__next, body");
  return {
    hasReactFiber: !!Object.keys(document.querySelector("form") || {}).find((k) =>
      k.startsWith("__reactFiber")
    ),
    bodyHtmlLength: document.body.innerHTML.length,
  };
});
console.log("react hydration check:", JSON.stringify(reactRoot));

// try clicking submit with empty form - should show client-side field errors if hydrated
await page.click('button[type="submit"]');
await page.waitForTimeout(500);
const errorText = await page.locator("text=Required").count().catch(() => 0);
console.log("client validation error visible count:", errorText);

await browser.close();
