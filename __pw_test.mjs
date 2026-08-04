import { chromium } from "playwright";
import path from "node:path";

const shotDir = path.resolve(import.meta.dirname, "shots");
await import("node:fs/promises").then((fs) =>
  fs.mkdir(shotDir, { recursive: true })
);

const browser = await chromium.launch();
const context = await browser.newContext();
await context.grantPermissions(["clipboard-read", "clipboard-write"], {
  origin: "http://127.0.0.1:3000",
});
const page = await context.newPage();
const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
page.on("pageerror", (err) => errors.push(String(err)));

async function shot(name) {
  await page.screenshot({ path: path.join(shotDir, `${name}.png`), fullPage: true });
  console.log("screenshot:", name);
}

try {
  // Login
  await page.goto("http://127.0.0.1:3000/login", { timeout: 60000 });
  await page.fill('input[name="email"]', "admin@test.local");
  await page.fill('input[name="password"]', "TestPassword123!");
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/(all-accounts|new-accounts)?$/, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await shot("01-after-login");

  // Go to Number Management
  await page.goto("http://127.0.0.1:3000/number-management");
  await page.waitForSelector("text=Number Management", { timeout: 15000 });
  await shot("02-number-management-empty");

  // Single entry add
  await page.getByRole('button', { name: 'Add Numbers', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Add numbers' });
  await dialog.waitFor({ timeout: 45000 });
  await page.fill('#number', "+120518788");
  await page.fill('#accessLink', "https://api.sms8.net/api/record?token=4jfqbmaerq1o95dbqphr8rr1laieupjaa7");
  await shot("03-single-entry-filled");
  await dialog.getByRole('button', { name: 'Add number', exact: true }).click();
  await page.waitForSelector("text=Number added successfully.", { timeout: 45000 });
  await page.waitForTimeout(500);
  await shot("04-after-single-add");

  // Bulk add
  await page.getByRole('button', { name: 'Add Numbers', exact: true }).click();
  await dialog.waitFor({ timeout: 45000 });
  await dialog.getByRole('button', { name: 'Bulk Add', exact: true }).click();
  const bulkText = [
    "+120603429----https://api.sms8.net/api/record?token=2773vcqidnwan7hz8z9eir9kak14b9aa",
    "+120518691----https://api.sms8.net/api/record?token=2kwja1ooesgcnrxs36ye2skvcr4txi0u6e",
    "+12063368----https://api.sms8.net/api/record?token=n6ejv35ere6qvi1mkelmsx67riysdqlu",
    "", // empty line should be ignored
    "this-line-is-invalid-no-separator",
  ].join("\n");
  await page.fill("#bulkText", bulkText);
  await shot("05-bulk-add-filled");
  await dialog.getByRole('button', { name: 'Import numbers', exact: true }).click();
  await page.waitForSelector("text=/imported successfully/", { timeout: 45000 });
  await page.waitForTimeout(500);
  await shot("06-after-bulk-import-with-failure-shown");

  // Close dialog (there was 1 failed line so dialog stays open)
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await shot("07-table-with-4-numbers");

  // Copy number
  await page.click('button[title="Click to copy"]:has-text("+120518788")');
  await page.waitForSelector("text=Number copied!", { timeout: 20000 });
  await shot("08-number-copied-toast");

  // Toggle status
  const statusBtn = page.locator('tr:has-text("+120518788") button:has-text("Unlinked")');
  await statusBtn.click();
  await page.waitForSelector('tr:has-text("+120518788") button:has-text("Linked")', { timeout: 20000 });
  await shot("09-status-toggled-to-linked");

  // Set expiry date
  const expiryInput = page.locator('tr:has-text("+120518788") input[type="date"]');
  await expiryInput.fill("2026-12-31");
  await expiryInput.dispatchEvent("change");
  await page.waitForTimeout(1200);
  await shot("10-expiry-date-set");

  // Search full number
  await page.fill('input[placeholder*="Search"]', "+120518788");
  await page.waitForTimeout(500);
  await shot("11-search-full-number");

  // Search partial (+1...88)
  await page.fill('input[placeholder*="Search"]', "+1...88");
  await page.waitForTimeout(500);
  await shot("12-search-partial-dots");

  // Clear search
  await page.fill('input[placeholder*="Search"]', "");
  await page.waitForTimeout(500);

  // Delete a number
  const deleteBtn = page.locator('tr:has-text("+12063368") button:has-text("Delete")');
  await deleteBtn.click();
  const deleteDialog = page.getByRole('dialog', { name: 'Delete this number?' });
  await deleteDialog.waitFor({ timeout: 45000 });
  await shot("13-delete-confirm-dialog");
  await deleteDialog.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.waitForSelector("text=Number deleted successfully.", { timeout: 45000 });
  await page.waitForTimeout(500);
  await shot("14-after-delete");

  console.log("CONSOLE_ERRORS:", JSON.stringify(errors, null, 2));
  console.log("TEST_COMPLETE_OK");
} catch (err) {
  console.error("TEST_FAILED:", err);
  await shot("ERROR-state");
  console.log("CONSOLE_ERRORS:", JSON.stringify(errors, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
}
