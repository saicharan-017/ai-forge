import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function completeOnboarding(page: Page, name = "Ada") {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Build the skills to ship real AI products/i })).toBeVisible();
  await page.getByLabel("What should I call you?").fill(name);
  await page.getByRole("button", { name: "Continue", exact: true }).click();

  await expect(page.getByRole("heading", { name: /Where are you headed/i })).toBeVisible();
  await page.getByRole("button", { name: "Continue", exact: true }).click();

  await expect(page.getByRole("heading", { name: /Shape your study rhythm/i })).toBeVisible();
  await page.getByRole("button", { name: /Open my workspace/i }).click();

  await expect(page.getByRole("heading", { name: new RegExp(`Welcome back, ${name}`, "i") })).toBeVisible();
}

test("onboarding persists locally and navigation works", async ({ page }) => {
  await completeOnboarding(page, "Ada");

  // Data survives a full reload because it is stored in IndexedDB.
  await page.reload();
  await expect(page.getByRole("heading", { name: /Welcome back, Ada/i })).toBeVisible();

  // A lesson day renders its full content.
  await page.goto("/lessons/1");
  await expect(page.getByRole("heading", { level: 1, name: /Introduction to computers and programming/i })).toBeVisible();
  await expect(page.getByText(/By the end of this day/i).first()).toBeVisible();

  // The assessment index lists the daily checks.
  await page.goto("/tests");
  await expect(page.getByRole("heading", { name: /Check what you can actually do/i })).toBeVisible();
  await expect(page.getByText(/Day 1/i).first()).toBeVisible();

  // Settings opens on the profile section.
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: /Make the forge fit the way you study/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Appearance/i })).toBeVisible();
});

test("command palette opens and filters pages", async ({ page }) => {
  await completeOnboarding(page, "Grace");
  await page.keyboard.press("Control+k");
  const search = page.getByLabel("Search", { exact: true });
  await expect(search).toBeVisible();
  await search.fill("revision");
  await expect(page.getByRole("dialog", { name: "Command palette" })).toContainText(/Revision/i);
  await page.keyboard.press("Escape");
  await expect(search).toBeHidden();
});

test("playground runs JavaScript in an isolated worker", async ({ page }) => {
  await completeOnboarding(page, "Linus");
  await page.goto("/playground");
  await expect(page.getByRole("heading", { name: /A real, isolated code workspace/i })).toBeVisible();

  await page.getByRole("button", { name: "JavaScript", exact: true }).click();
  await page.getByRole("button", { name: /Run code/i }).click();

  const consoleOutput = page.locator(".console-output");
  await expect(consoleOutput).toContainText("Summary:", { timeout: 30_000 });
  await expect(consoleOutput).toContainText("Open tasks:");
});

test("playground runs SQL and returns real rows", async ({ page }) => {
  await completeOnboarding(page, "Edsger");
  await page.goto("/playground");

  await page.getByRole("button", { name: "SQLite", exact: true }).click();
  await page.getByRole("button", { name: /Run code/i }).click();

  const consoleOutput = page.locator(".console-output");
  await expect(consoleOutput).toContainText("Mira|91", { timeout: 30_000 });
  await expect(consoleOutput).toContainText("Asha|88");
});

test("a daily assessment starts, autosaves, and submits", async ({ page }) => {
  await completeOnboarding(page, "Katherine");
  await page.goto("/tests/daily-1");
  await expect(page.getByRole("heading", { name: /Day 1 knowledge check/i })).toBeVisible();

  await page.getByRole("button", { name: /Start assessment/i }).click();
  await expect(page.getByText(/Question 1 of/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /Mark for review/i })).toBeVisible();

  // Answer nothing and submit: the result must show 0 objective marks, not invented ones.
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await page.getByRole("button", { name: /Submit and grade/i }).click();
  await expect(page.getByText(/0\/\d+ objective marks/i)).toBeVisible();
});

test("mobile viewport shows mobile navigation and a readable lesson", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await completeOnboarding(page, "Mobile");

  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.goto("/lessons/1");
  await expect(page.getByRole("heading", { level: 1, name: /Introduction to computers and programming/i })).toBeVisible();
  await expect(page.getByText(/By the end of this day/i).first()).toBeVisible();
});

test("a JSON backup exports and imports again", async ({ page }) => {
  await completeOnboarding(page, "Margaret");
  await page.goto("/settings");
  await page.getByRole("button", { name: "Data & privacy", exact: true }).click();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /Export backup/i }).click();
  const download = await downloadPromise;
  const path = await download.path();
  expect(path).toBeTruthy();

  const text = await readFile(path as string, "utf8");
  const payload = JSON.parse(text) as { app: string; data: { profile: { name: string }[] } };
  expect(payload.app).toBe("AI FORGE");
  expect(payload.data.profile[0].name).toBe("Margaret");

  await page.locator('input[type="file"]').setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(text, "utf8"),
  });
  await expect(page.getByText(/Backup imported/i).first()).toBeVisible();
});
