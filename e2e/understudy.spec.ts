import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ANSWER =
  "I look after sales data. In my last project I cleaned 12,000 orders with SQL and found that three shops sent the same order twice. I told the shops, we fixed the export, and the weekly report has been right since then.";

/** Opens the first screen in one theme and writes down every request that leaves the site. */
async function visit(page: Page, theme: "light" | "dark" = "light") {
  const away: string[] = [];
  page.on("request", (request) => {
    const { protocol, hostname } = new URL(request.url());
    if (protocol.startsWith("http") && hostname !== "localhost") away.push(request.url());
  });
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
  await page.goto("/");
  return away;
}

test("a practice goes from the first screen to a saved review", async ({ page }) => {
  const away = await visit(page);
  await page.getByRole("button", { name: /Change the part/ }).click();
  await page.getByRole("button", { name: "Data analyst", exact: true }).click();
  await expect(page.getByRole("button", { name: "Data analyst. Change the part" })).toBeVisible();
  await page.getByLabel("Round").selectOption("hr");
  await page.getByRole("button", { name: "Practise with notes" }).click();

  await page.getByRole("button", { name: "Whisper me a line" }).click();
  await expect(page.locator(".whispers li")).toHaveCount(1);
  await page.getByLabel("Your answer").fill(ANSWER);
  await page.getByRole("button", { name: "Show me the notes" }).click();
  await expect(page.getByRole("heading", { name: "Next time" })).toBeVisible();
  await expect(page.locator("mark", { hasText: "12,000" })).toBeVisible();

  // A reload in the middle of a rehearsal loses nothing.
  await page.reload();
  await expect(page.getByLabel("Your answer")).toHaveValue(ANSWER);
  await page.getByRole("button", { name: "End here" }).click();

  await expect(page.getByRole("heading", { name: "Notes on your data analyst interview" })).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download it" }).click()]);
  expect(await readFile(await file.path(), "utf8")).toContain("12,000 orders");

  await page.getByRole("link", { name: /reviews/i }).first().click();
  await expect(page.getByRole("heading", { name: "Every rehearsal so far" })).toBeVisible();
  await expect(page.locator(".shows > ol > li")).toHaveCount(1);
  expect(away).toEqual([]);
});

test("a loop that never ends is stopped, and the page keeps working", async ({ page }) => {
  await visit(page);
  await page.getByLabel("Round").selectOption("coding");
  await page.getByRole("button", { name: "Start the mock interview" }).click();
  const code = page.getByLabel("Your code in JavaScript");
  const starter = await code.inputValue();
  await code.fill(starter.replace(/\{[\s\S]*\}/, "{\n  while (true) {}\n}"));
  await page.getByRole("button", { name: "Run the tests" }).click();
  // The loop is running now, and the page still answers.
  await page.getByRole("button", { name: /Give me a hint/ }).click();
  await expect(page.locator(".hints li")).toHaveCount(1);
  await expect(page.getByText("Is there a loop that never stops?")).toBeVisible({ timeout: 20_000 });

  await code.fill(starter);
  await page.getByRole("button", { name: "Run the tests" }).click();
  await expect(page.locator('.results[data-phase="done"]')).toContainText("tests passed");
});

test("the house lights go down and stay down", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  const after = (await html.getAttribute("data-theme")) === "light" ? "dark" : "light";
  await page.getByRole("switch", { name: "House lights" }).click();
  await expect(html).toHaveAttribute("data-theme", after);
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", after);
});

for (const theme of ["light", "dark"] as const) {
  test(`no accessibility problems in the ${theme} theme`, async ({ page }) => {
    test.slow();
    await page.emulateMedia({ reducedMotion: "reduce" });
    const check = async (place: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map(({ id, nodes }) => `${place}, ${id}: ${nodes.slice(0, 3).map((node) => node.target.join(" ")).join(", ")}`)).toEqual([]);
    };
    await visit(page, theme);
    await check("first screen");
    await page.getByRole("button", { name: /Change the part/ }).click();
    await check("list of parts");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Practise with notes" }).click();
    await page.getByLabel("Your answer").fill(ANSWER);
    await check("question");
    await page.getByRole("button", { name: "Show me the notes" }).click();
    await check("notes");
    await page.getByRole("button", { name: "End here" }).click();
    await expect(page.locator("#notes")).toBeVisible();
    await check("review");
    for (const path of ["/reviews", "/privacy"]) {
      await page.goto(path);
      await check(path);
    }
  });
}
