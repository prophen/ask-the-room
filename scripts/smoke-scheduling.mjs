// Requires Vite on 5175. Creates synthetic dev data; credentials stay in memory.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
assert.equal(process.env.CONVEX_DEPLOYMENT, "dev:posh-toucan-669");
assert.equal(
  process.env.VITE_CONVEX_URL,
  "https://posh-toucan-669.convex.cloud",
);
const url = process.env.VITE_CONVEX_URL;
const publicClient = new ConvexHttpClient(url, { logger: false });
const sessions = [];
const browser = await chromium.launch({ headless: true });
let speakerPage;
try {
  async function account() {
    const client = new ConvexHttpClient(url, { logger: false });
    const credentials = {
      username: `speaker${randomBytes(8).toString("hex")}`,
      password: randomBytes(24).toString("base64url"),
    };
    const result = await client.mutation(
      api.auth.signUpWithUsernamePassword,
      credentials,
    );
    assert.equal(result.status, "complete");
    client.setAuth(result.tokens.accessToken);
    sessions.push({ client, tokens: result.tokens });
    return { client, credentials };
  }
  const owner = await account(),
    other = await account();
  const title =
    "A long title for a conversation about how to include everyone and keep questions readable across phone and projector views".slice(
      0,
      120,
    );
  const code = await owner.client.mutation(api.talks.create, { title });
  const body =
    "How can we include people who need time to think before asking a question, and make sure that people joining remotely can follow the conversation? ".padEnd(
      280,
      "x",
    );
  const voterId = "speaker_smoke_browser_123";
  const questionId = await publicClient.mutation(api.questions.ask, {
    code,
    body,
    authorId: voterId,
  });
  for (const denied of [publicClient, other.client]) {
    await assert.rejects(
      denied.mutation(api.talks.setIntake, { code, open: false }),
    );
    for (const status of ["answered", "hidden"])
      await assert.rejects(
        denied.mutation(api.questions.setStatus, { code, questionId, status }),
      );
  }
  const ownContext = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  const audienceContext = await browser.newContext({
    viewport: { width: 375, height: 812 },
  });
  speakerPage = await ownContext.newPage();
  const audience = await audienceContext.newPage();
  const errors = [];
  for (const p of [speakerPage, audience])
    p.on("pageerror", (e) => errors.push(e.message));
  await speakerPage.goto(`http://127.0.0.1:5175/t/${code}/speaker`);
  await speakerPage
    .getByLabel("Username", { exact: true })
    .fill(owner.credentials.username);
  await speakerPage
    .getByLabel("Password", { exact: true })
    .fill(owner.credentials.password);
  await speakerPage
    .getByRole("button", { name: "Sign in", exact: true })
    .click();
  await speakerPage.getByRole("button", { name: "Close questions" }).waitFor();
  await audience.goto(`http://127.0.0.1:5175/t/${code}`);
  await audience.getByText(body, { exact: true }).waitFor();
  await audience
    .getByLabel("Your question")
    .fill("Keep this draft through intake changes");

  const closesAt = Date.now() + 8000;
  await owner.client.mutation(api.talks.setClosingTime, { code, closesAt });
  await speakerPage.getByText(/Scheduled closure:/).waitFor();
  await audience.getByText(/Questions are closed/).waitFor({ timeout: 20000 });
  const observedDelayMs = Date.now() - closesAt;
  await speakerPage.getByRole("button", { name: "Open questions" }).waitFor();
  await audience
    .getByRole("button", { name: `Upvote: ${body}`, exact: true })
    .click();
  await speakerPage.getByText("1 votes", { exact: true }).waitFor();
  assert.equal(
    await audience.getByLabel("Your question").inputValue(),
    "Keep this draft through intake changes",
  );
  for (const denied of [publicClient, other.client]) {
    await assert.rejects(
      denied.mutation(api.talks.setClosingTime, {
        code,
        closesAt: Date.now() + 60000,
      }),
    );
  }
  await speakerPage.getByRole("button", { name: "Open questions" }).click();
  const localFuture = await speakerPage.evaluate(() => {
    const date = new Date(Date.now() + 120000);
    const pad = (x) => String(x).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  });
  await speakerPage.getByLabel("Close questions at").fill(localFuture);
  await speakerPage.getByRole("button", { name: "Save closing time" }).click();
  await speakerPage.getByText(/Scheduled closure:/).waitFor();
  await speakerPage
    .getByRole("button", { name: "Cancel automatic closure" })
    .click();
  await speakerPage.getByText("No automatic closure scheduled.").waitFor();
  const widths = [];
  for (const width of [375, 1280, 1920]) {
    await speakerPage.setViewportSize({ width, height: 1080 });
    assert.equal(
      await speakerPage.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    widths.push(width);
  }
  assert.deepEqual(errors, []);
  const result = {
    code,
    closesAt,
    observedDelayMs,
    scheduledClosureLiveBothViews: true,
    votingWhileClosed: true,
    draftPreserved: true,
    schedulingAnonymousAndOtherSpeakerRejected: true,
    browserSaveAndCancel: true,
    noOverflowWidths: widths,
    pageErrors: errors.length,
  };
  writeFileSync(
    "docs/issue-8-smoke-results.json",
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(JSON.stringify(result));
} finally {
  if (speakerPage && !speakerPage.isClosed()) {
    const signOut = speakerPage.getByRole("button", {
      name: "Sign out",
      exact: true,
    });
    if (await signOut.isVisible()) {
      await signOut.click();
      await speakerPage
        .getByRole("heading", { name: "Speaker sign-in" })
        .waitFor();
    }
  }
  await browser.close();
  for (const { client, tokens } of sessions)
    await client.mutation(api.auth.signOut, {
      refreshToken: tokens.refreshToken,
    });
}
