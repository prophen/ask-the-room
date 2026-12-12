// Explicitly authorized production smoke. Private credentials are file arguments.
// Retains labeled fixtures; never approves a real finding. Revokes all sessions.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { ConvexHttpClient } from "convex/browser";
const target = "beaming-pika-848";
assert.equal(process.env.APPROVED_ACCEPTANCE_TARGET, target);
assert.ok(!process.env.CONVEX_DEPLOY_KEY);
const url = `https://${target}.convex.cloud`;
const client = () => new ConvexHttpClient(url, { logger: false });
const owner = client(),
  other = client(),
  publicClient = client();
const sessions = [];
let code, fixtureId;
let stage = "owner sign-in";
async function login(c, fn, credentials) {
  const result = await c.mutation(fn, credentials);
  if (result.status !== "complete")
    console.error({
      authError: result.userError?.error,
      retryAfterMs: result.userError?.retryAfterMs,
    });
  assert.equal(result.status, "complete");
  c.setAuth(result.tokens.accessToken);
  sessions.push({ c, tokens: result.tokens });
}
try {
  await login(owner, "auth:signInWithUsernamePassword", {
    username: readFileSync(process.argv[2], "utf8").trim(),
    password: readFileSync(process.argv[3], "utf8"),
  });
  stage = "owner role";
  assert.equal((await owner.query("users:viewer", {})).owner, true);
  stage = "second signup";
  await login(other, "auth:signUpWithUsernamePassword", {
    username: `acceptance${randomBytes(8).toString("hex")}`,
    password: randomBytes(24).toString("base64url"),
  });
  assert.equal((await other.query("users:viewer", {})).owner, false);
  stage = "create talk";
  code = await owner.mutation("talks:create", {
    title: "Production acceptance — Nikema’s phone check",
  });
  stage = "owner role";
  assert.equal(
    (await owner.query("talks:getByCode", { code })).isSpeaker,
    true,
  );
  assert.equal(
    (await other.query("talks:getByCode", { code })).isSpeaker,
    false,
  );
  stage = "question creation";
  const voterId = `acceptance_${randomBytes(12).toString("hex")}`;
  const qid = await publicClient.mutation("questions:ask", {
    code,
    authorId: voterId,
    body: "Synthetic API check: can questions, votes and moderation round-trip?",
  });
  stage = "denied mutations";
  for (const c of [publicClient, other]) {
    await assert.rejects(c.mutation("talks:setIntake", { code, open: false }));
    await assert.rejects(
      c.mutation("questions:setStatus", {
        code,
        questionId: qid,
        status: "answered",
      }),
    );
    await assert.rejects(
      c.mutation("buildLog:respond", {
        id: "nonexistent",
        decision: "unresolved",
        note: "",
        expectedRevision: 0,
      }),
    );
  }
  stage = "vote toggle";
  assert.deepEqual(
    await publicClient.mutation("questions:toggleVote", {
      code,
      questionId: qid,
      voterId,
    }),
    { hasVoted: true, voteCount: 1 },
  );
  stage = "vote toggle";
  assert.deepEqual(
    await publicClient.mutation("questions:toggleVote", {
      code,
      questionId: qid,
      voterId,
    }),
    { hasVoted: false, voteCount: 0 },
  );
  stage = "intake";
  await owner.mutation("talks:setIntake", { code, open: false });
  await assert.rejects(
    publicClient.mutation("questions:ask", {
      code,
      authorId: voterId,
      body: "Must not be submitted while closed",
    }),
  );
  assert.equal(
    (
      await publicClient.mutation("questions:toggleVote", {
        code,
        questionId: qid,
        voterId,
      })
    ).hasVoted,
    true,
  );
  stage = "intake";
  await owner.mutation("talks:setIntake", { code, open: true });
  stage = "moderation";
  await owner.mutation("questions:setStatus", {
    code,
    questionId: qid,
    status: "answered",
  });
  const list = (status) =>
    publicClient.query("questions:list", {
      code,
      status,
      paginationOpts: { numItems: 20, cursor: null },
      voterId,
    });
  assert.ok((await list("answered")).page.some((q) => q._id === qid));
  stage = "moderation";
  await owner.mutation("questions:setStatus", {
    code,
    questionId: qid,
    status: "hidden",
  });
  assert.ok(!(await list("answered")).page.some((q) => q._id === qid));
  await assert.rejects(
    publicClient.mutation("questions:toggleVote", {
      code,
      questionId: qid,
      voterId,
    }),
  );
  stage = "fixture creation";
  const fixture = {
    phase: "tests",
    feature: "Synthetic production authorization fixture — not a finding",
    whoHitIt: "agent",
    task: "Test production owner-only review writes without reviewing a real finding.",
    whatTried:
      "Created this explicitly labeled test record during authorized production acceptance.",
    docsConsulted: [],
    docsAnswered: "did-not-look",
    cause: "other",
    resolution:
      "Synthetic test data, not an error or evidence of a product defect. Retained to preserve test history.",
    reviewPacket: {
      whatHappened:
        "This record is a synthetic authorization fixture, not a build snag.",
      evidence: ["scripts/production-acceptance.mjs"],
      interpretation:
        "No failure or cause classification is inferred from this fixture.",
      uncertainty:
        "A passing API test does not prove browser or physical-device behavior.",
    },
  };
  fixtureId = JSON.parse(
    execFileSync(
      "npx",
      [
        "convex",
        "run",
        "--deployment",
        target,
        "--component",
        "buildLog",
        "entries:add",
        JSON.stringify(fixture),
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
    ).trim(),
  );
  const first = await publicClient.query("buildLog:list", {
    paginationOpts: { numItems: 100, cursor: null },
  });
  const record = first.page.find((e) => e._id === fixtureId);
  assert.ok(record);
  for (const c of [publicClient, other])
    await assert.rejects(
      c.mutation("buildLog:respond", {
        id: fixtureId,
        decision: "unresolved",
        note: "Denied synthetic attempt",
        expectedRevision: record.revision ?? 0,
      }),
    );
  const deniedState = await publicClient.query("buildLog:list", {
    paginationOpts: { numItems: 100, cursor: null },
  });
  assert.deepEqual(
    deniedState.page.find((e) => e._id === fixtureId),
    record,
  );
  stage = "owner response";
  await owner.mutation("buildLog:respond", {
    id: fixtureId,
    decision: "unresolved",
    note: "Synthetic owner-write acceptance check. This is not review of a real finding.",
    expectedRevision: record.revision ?? 0,
  });
  const after = await publicClient.query("buildLog:list", {
    paginationOpts: { numItems: 100, cursor: null },
  });
  const updated = after.page.find((e) => e._id === fixtureId);
  assert.equal(updated.reviewed, false);
  assert.equal(updated.reviewResponse.decision, "unresolved");
  const history = await publicClient.query("buildLog:history", {
    id: fixtureId,
    paginationOpts: { numItems: 10, cursor: null },
  });
  assert.equal(history.page.length, 1);
  assert.equal(history.page[0].response.decision, "unresolved");
  for (const before of first.page.filter((e) => e._id !== fixtureId))
    assert.deepEqual(
      after.page.find((e) => e._id === before._id),
      before,
    );
  stage = "revocation";
  for (const { c, tokens } of sessions) {
    await c.mutation("auth:signOut", { refreshToken: tokens.refreshToken });
    assert.equal(await c.query("users:viewer", {}), null);
  }
  const result = {
    checkedAt: new Date().toISOString(),
    target,
    code,
    fixtureId,
    ownerRole: true,
    newSignupIsNotOwner: true,
    anonymousAndOtherSpeakerDenied: true,
    submitVoteUnvote: true,
    closedIntakeRejectsSubmission: true,
    votingWhileClosed: true,
    answerHide: true,
    ownerReviewWriteOnSyntheticOnly: true,
    historyRetained: true,
    realEntriesUnchanged: true,
    sessionRevocation: true,
    browserAndPhoneNotEstablishedByThisScript: true,
  };
  writeFileSync(
    "docs/issue-11-production-acceptance-results.json",
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error({
    stage,
    errorName: error?.name,
    errorCode: error?.code,
    assertion: error?.operator,
  });
  console.error(
    "Production acceptance failed; credentials/tokens withheld. Inspect fixture state before retry.",
  );
  process.exitCode = 1;
} finally {
  stage = "revocation";
  for (const { c, tokens } of sessions) {
    try {
      await c.mutation("auth:signOut", { refreshToken: tokens.refreshToken });
    } catch {}
    c.clearAuth();
  }
}
