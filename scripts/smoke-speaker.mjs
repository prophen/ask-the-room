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
  const start = performance.now();
  await speakerPage.getByRole("button", { name: "Close questions" }).click();
  await audience.getByText(/Questions are closed/).waitFor();
  const closedMs = Math.round(performance.now() - start);
  assert.equal(
    await audience
      .getByRole("button", { name: "Ask question", exact: true })
      .isDisabled(),
    true,
  );
  await audience
    .getByRole("button", { name: `Upvote: ${body}`, exact: true })
    .click();
  await speakerPage.getByText("1 votes", { exact: true }).waitFor();
  await speakerPage.getByRole("button", { name: "Open questions" }).click();
  await audience.waitForFunction(
    () => !document.querySelector(".talk-form button").disabled,
  );
  assert.equal(
    await audience.getByLabel("Your question").inputValue(),
    "Keep this draft through intake changes",
  );
  const answerStart = performance.now();
  await speakerPage.getByRole("button", { name: "Mark answered" }).click();
  await audience.locator("details summary").click();
  await audience.locator("details").getByText(body, { exact: true }).waitFor();
  const answeredMs = Math.round(performance.now() - answerStart);
  await speakerPage
    .getByText("No unanswered questions.", { exact: false })
    .waitFor();
  await speakerPage
    .locator("summary")
    .filter({ hasText: /^Answered$/ })
    .click();
  await speakerPage.getByRole("button", { name: "Hide", exact: true }).click();
  await audience
    .getByText(body, { exact: true })
    .waitFor({ state: "detached" });
  const widths = [];
  // Recreate a public top question to measure the full long-content layout.
  await publicClient.mutation(api.questions.ask, {
    code,
    body,
    authorId: voterId,
  });
  await speakerPage.getByText(body, { exact: true }).waitFor();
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
  await speakerPage
    .getByRole("button", { name: "Sign out", exact: true })
    .click();
  await speakerPage.getByRole("heading", { name: "Speaker sign-in" }).waitFor();
  assert.deepEqual(errors, []);
  const result = {
    code,
    closedMs,
    answeredMs,
    closeReopenLive: true,
    answerHideLive: true,
    votingWhileClosed: true,
    draftPreserved: true,
    anonymousAndOtherSpeakerRejected: true,
    browserSignInOut: true,
    noOverflowWidths: widths,
    pageErrors: errors.length,
  };
  writeFileSync(
    "docs/issue-7-smoke-results.json",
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
