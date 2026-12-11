// Requires dev:web on 5175 and writes one synthetic question to the dev fixture.
import assert from "node:assert/strict";
import { chromium } from "playwright";
assert.equal(process.env.CONVEX_DEPLOYMENT, "dev:posh-toucan-669");
assert.equal(
  process.env.VITE_CONVEX_URL,
  "https://posh-toucan-669.convex.cloud",
);
const browser = await chromium.launch({ headless: true });
try {
  const profile = await browser.newContext({
    viewport: { width: 375, height: 812 },
  });
  const privateProfile = await browser.newContext();
  const a = await profile.newPage();
  const same = await profile.newPage();
  const b = await privateProfile.newPage();
  const errors = [];
  for (const page of [a, same, b])
    page.on("pageerror", (e) => errors.push(e.message));
  await Promise.all(
    [a, same, b].map((page) => page.goto("http://127.0.0.1:5175/t/TGT83H")),
  );
  for (const page of [a, same, b])
    await page.waitForFunction(() =>
      localStorage.getItem("ask-the-room:audience-id"),
    );
  const id = (page) =>
    page.evaluate(() => localStorage.getItem("ask-the-room:audience-id"));
  assert.equal(await id(a), await id(same));
  assert.notEqual(await id(a), await id(b));
  await a
    .getByLabel("Your question")
    .fill(`Issue 5 live browser check ${Date.now()}`);
  const body = await a.getByLabel("Your question").inputValue();
  await a.getByRole("button", { name: "Ask question" }).waitFor();
  const start = performance.now();
  const observed = b
    .getByText(body, { exact: true })
    .waitFor()
    .then(() => performance.now() - start);
  await a.getByLabel("Your question").press("Control+Enter");
  const elapsed = await observed;
  await a.getByText("Question sent.", { exact: true }).waitFor();
  assert.equal(await a.getByLabel("Your question").inputValue(), "");
  assert.equal(
    await a
      .getByLabel("Your question")
      .evaluate((el) => el === document.activeElement),
    true,
  );
  assert.equal(await a.locator("details").getAttribute("open"), null);
  assert.equal(
    await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    true,
  );
  await same.goto("http://127.0.0.1:5175/");
  await same.getByLabel("Join code").fill(" tgt83h ");
  await same.getByLabel("Join code").press("Enter");
  await same.waitForURL("**/t/TGT83H");
  await same.goto("http://127.0.0.1:5175/t/ZZZZZZ");
  await same.getByRole("heading", { name: "Talk not found" }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify({
      liveAppearanceMs: Math.round(elapsed),
      sharedTabs: true,
      separateProfile: true,
      keyboardAndFocus: true,
      phoneWidth: 375,
      noOverflow: true,
      normalizedJoin: true,
      notFound: true,
      pageErrors: errors.length,
    }),
  );
} finally {
  await browser.close();
}
