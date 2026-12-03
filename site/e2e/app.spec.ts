import { expect, test, type Page } from "@playwright/test";

/** Press and hold an element long enough to complete a hold-to-confirm control. */
async function hold(page: Page, name: RegExp | string) {
  const el = page.getByRole("button", { name }).first();
  await el.scrollIntoViewIfNeeded();
  const box = (await el.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(1100);
  await page.mouse.up();
}

/** Collects every failed same-origin request and every console error, so a missing file can never hide behind a blank page. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on("response", (r) => {
    const u = new URL(r.url());
    if (u.origin === new URL(page.url() === "about:blank" ? r.url() : page.url()).origin && r.status() >= 400 && !u.pathname.startsWith("/api/")) problems.push(`${r.status()} ${u.pathname}`);
  });
  page.on("console", (m) => { if (m.type() === "error") problems.push(`console: ${m.text()}`); });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  return problems;
}

test("the site's Open the app button leads to a working app, not a blank page", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Open the live app" }).click();
  await expect(page).toHaveURL(/\/app\/?/);
  await expect(page.getByText("Pick the place first.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Get started" })).toBeVisible();
  expect(problems, problems.join("\n")).toEqual([]);
});

test("a deep link inside the app renders, not a blank page", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/app/plans");
  await expect(page.getByText("No plans yet.", { exact: false })).toBeVisible();
  expect(problems, problems.join("\n")).toEqual([]);
});

test("the whole flow works: onboarding, private hook, unlock, plan, chat nudge, close", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/app");
  await page.getByRole("button", { name: "Get started" }).click();
  await page.getByRole("button", { name: "I agree" }).click();
  await page.getByLabel("First name").fill("Aom");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click(); // area keeps its default
  await page.getByLabel("Birth year").fill("1996");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Woman", exact: true }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click(); // open to everyone
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Next" }).click(); // goal, kids and pace keep their defaults
  for (const place of ["Lumphini Park", "Or Tor Kor Market", "Yaowarat street food"]) await page.getByRole("button", { name: `Pin ${place}` }).click();
  await page.getByRole("button", { name: "Next" }).click();
  for (const slot of ["Sat Evening", "Sat Afternoon", "Sun Morning"]) await page.getByRole("button", { name: slot }).click();
  await page.getByRole("button", { name: "Start", exact: true }).click();

  // The hook is private: after tapping, only "your pinky is out" is shown.
  await expect(page.getByText(/1 of \d+ today/)).toBeVisible();
  await hold(page, /Hook pinkies Mint/);
  await expect(page.getByText("Your pinky is out.")).toBeVisible();
  await expect(page.getByText("both hooked pinkies")).toHaveCount(0);

  // The sample person hooks back after a moment: both find out, with a neutral notice.
  await expect(page.getByText("You and Mint both hooked pinkies.")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("Something nice is waiting for you")).toBeVisible();
  await page.getByRole("button", { name: "Open our plan" }).click();

  // The plan uses the place both pinned, and a link is never sent in chat.
  await expect(page.getByText("Plan with Mint")).toBeVisible();
  // One of the three shared places is proposed (the pick is seeded per plan, so it varies).
  await expect(page.getByText(/You both pinned (Lumphini Park|Or Tor Kor Market|Yaowarat street food)\./)).toBeVisible();
  await hold(page, /Confirm this plan/);
  await page.getByRole("textbox", { name: "Message" }).fill("https://example.com");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Links aren't sent in Koi.")).toBeVisible();
  expect(problems, problems.join("\n")).toEqual([]);
});

test("the website shows the real app in the phone, and it is usable", async ({ page }) => {
  await page.goto("/");
  const frame = page.frameLocator('iframe[title="The Koi app, live"]').first();
  await expect(frame.getByRole("button", { name: /Search Bangkok|Get started/ }).first()).toBeVisible({ timeout: 40_000 });
  await expect(page.getByRole("heading", { name: "Pick the place first." })).toBeVisible();
  // The old technical demo is gone: no switches for "Sam", no paint-your-hours grid.
  await expect(page.getByText("Sam hooks pinkies too")).toHaveCount(0);
});

test.describe("Places: the real Bangkok map", () => {
  test("loads real map tiles, opens a Koi pick, pins and unpins it", async ({ page }) => {
    const tiles: number[] = [];
    page.on("response", (r) => { if (r.url().includes("tiles.openfreemap.org") && r.url().endsWith(".pbf")) tiles.push(r.status()); });
    await page.goto("/app/places");
    await expect(page.locator("canvas.maplibregl-canvas")).toBeVisible({ timeout: 30_000 });
    await expect.poll(() => tiles.filter((s) => s === 200).length, { timeout: 30_000 }).toBeGreaterThan(0);
    // A Koi pick is a button on the map. Tapping it opens the place sheet; the pin is private and can be undone.
    await page.evaluate(() => (window as any).__koiMap.jumpTo({ center: [100.5418, 13.7314], zoom: 14 }));
    await page.getByRole("button", { name: "Lumphini Park" }).first().click();
    await expect(page.getByRole("button", { name: "Pin this place" })).toBeVisible();
    await page.getByRole("button", { name: "Pin this place" }).click();
    await expect(page.getByRole("button", { name: "Unpin" })).toBeVisible();
    await page.getByRole("button", { name: "Unpin" }).click();
    await expect(page.getByRole("button", { name: "Pin this place" })).toBeVisible();
  });

  test("falls back to the offline schematic when map tiles can't load", async ({ page }) => {
    await page.route("**/tiles.openfreemap.org/**", (r) => r.abort());
    await page.goto("/app/places");
    await expect(page.getByRole("button", { name: "Pin Lumphini Park" }).first()).toBeVisible({ timeout: 30_000 });
  });

  test("duels turn answers into a private shortlist", async ({ page }) => {
    await page.goto("/app/duels");
    await expect(page.getByText("Where would you rather go?")).toBeVisible();
    for (let i = 0; i < 7; i++) {
      await page.getByRole("button", { name: /^Choose / }).first().click();
      await page.waitForTimeout(150);
    }
    await expect(page.getByRole("button", { name: "Use my top places as pins" })).toBeVisible();
    await page.getByRole("button", { name: "Use my top places as pins" }).click();
    await page.waitForTimeout(800); // the app saves a moment after each change
    await page.goto("/app/places");
    await expect(page.getByRole("button", { name: "Empty slot" })).not.toHaveCount(5, { timeout: 15_000 });
  });
});

test("the Bangkok Type quiz runs end to end and gives a type", async ({ page }) => {
  await page.goto("/app/quiz");
  await expect(page.getByText("What's your Bangkok Type?")).toBeVisible();
  await page.getByRole("button", { name: "Start" }).click();
  // 16 moments (plus up to two follow-ups and the style questions): always take the first answer shown.
  for (let n = 0; n < 24; n++) {
    if (await page.getByRole("button", { name: "Save to my profile" }).isVisible()) break;
    const first = page.getByRole("button").filter({ hasNotText: /None of these|Skip these|Cancel/ }).first();
    await first.click();
    await page.waitForTimeout(120);
  }
  await expect(page.getByRole("button", { name: "Save to my profile" })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText("A starting point, not a label.", { exact: false })).toBeVisible();
});
