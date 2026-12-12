# Convex demo plan: a shared talk Q&A, built with a coding agent, with the snags logged in a reusable component

> Edited for publication on December 10, 2026. Personal planning notes were removed or reworded. The scope, build steps, log fields and evidence standards are unchanged.

For Nikema's review. Nothing here has been built.

Working title: **Ask the Room** (rename it whenever).

## What this is for

The app is not the point. The log is. The app only has to be small, finished, and realtime. The deliverable is a case study that says: here is where the agent got stuck on Convex, here is whether the docs answered it, here is what I would change.

## Scope (small enough to finish)

One sentence: an audience submits and upvotes questions for a talk, the speaker marks them answered, and everyone sees changes live.

In:
- Create a talk (speaker, signed in) and get a short join code
- Audience joins by code, no account, asks a question, upvotes
- Speaker sees the same list, marks answered or hides, opens and closes question intake
- A public `/build-log` page that shows the agent build log live
- The build log itself as a local Convex component (`convex/components/buildLog/`), so it can be installed in another Convex app later

Out (say so in the write-up so nobody asks):
- Moderation tools beyond hide, profanity filtering, multiple speakers per talk
- Real identity for the audience (votes are per browser, so they can be gamed; that is fine for a demo and worth one sentence in the write-up)
- Payments, email, any third-party AI call

Target: roughly three to four working days: one to build, one to finish and deploy, one to record and write, plus up to a day for packaging the log as a component. That is my guess, not a promise. If the app is not working by the end of day two, cut the scheduled auto-close and passkeys first. If the component is what stalls, it can fall back to a plain `buildLog` table in the app, and the stall itself becomes a log entry.

## Views

1. **`/`** Home. Two buttons: "Start a talk" (asks for sign-in) and a field for a join code.
2. **`/t/:code`** Audience view. Ask box (280 characters), list sorted by upvotes, an upvote button that toggles, a collapsed "Answered" section. Works on a phone.
3. **`/t/:code/speaker`** Speaker view. Same list, with Mark answered, Hide, and an Open/Close intake toggle. The top unanswered question shown large, so it reads well on a projector.
4. **`/build-log`** The live build log (design below). Public, no sign-in.

## Convex features to use on purpose

Each one should have a reason you can state in one sentence, because those sentences become the case study.

| Feature | Where it goes | Why it earns its place |
| --- | --- | --- |
| Schema with validators | `talks`, `questions`, `votes` in the app; `entries` in the build-log component; status as `v.union` of literals | Gives the agent typed guardrails; also shows where the agent's generated code disagrees with the schema |
| Indexes | `talks.by_code`; `questions.by_talk_and_status_and_votes` (`["talkId","status","voteCount"]`) read with `.order("desc")`; `votes.by_question_and_voter` | Sorting by votes and enforcing one vote per person are the two places agents most often fall back to `.filter()` or a full scan. Worth checking. |
| Realtime queries | `useQuery` on the question list and the log | The whole demo. No polling code anywhere. |
| Mutations with authorization | `ask`, `toggleVote`, `setStatus`, `setIntake`; speaker-only checks done on the server | Shows the right place for the check, not the client |
| Optimistic update | `withOptimisticUpdate` on the upvote | Makes the vote feel instant; also a place to find out how the optimistic and real results reconcile |
| Convex Auth 2.0 | Speaker sign-in only. Start with username + password; passkey is a stretch | It shipped November 12, so most model training data predates it. Expect the agent to write v1-style code. That is a log entry either way. |
| Scheduled function | `ctx.scheduler.runAfter` to auto-close question intake at the talk's end time | Small, real use of scheduling. Cut it first if time is short. |
| Local component | The build log under `convex/components/buildLog/`, installed with `app.use(...)` in `convex/convex.config.ts` | Makes the log reusable in your next Convex project, packaged the way Convex's own components are. Bill Buster already used three components (static hosting, Firecrawl, AgentMail). |
| Pagination | `usePaginatedQuery` on the build log | The log grows; a good reason to use it rather than a toy one |
| Agent tooling | Run `npx convex ai-files install` (the AGENTS.md section and skills) and add the Convex MCP server (`npx -y convex@latest mcp start`) | This is how Convex tells agents to learn Convex. Test whether it works. Record the agent and version you used. |
| Tests (optional) | `convex-test` with Vitest: one test that a second vote from the same voter does not count twice | Cheap, and a good place for docs friction |

Things I am not sure about and you should check on day one rather than trust me:
- Convex Auth 2.0's docs list username/password, email/password, magic link, passkeys, and Apple/Google/GitHub/Discord. I did not find an anonymous sign-in, which is why the audience uses a per-browser id instead. If it does exist, that is a docs-discoverability entry.
- Whether the AI files install cleanly into a fresh project and which agent actually reads them.

Design decision to log and explain: keep a denormalized `voteCount` on each question (cheap to sort by, as the index above needs) versus counting `votes` rows on read. A counter on one document means many people upvoting the same question at once can cause write conflicts. Pick one on purpose, and if you can, test it with a quick burst of votes and write down what happened.

## Audience identity (keep it simple)

The audience gets a random id saved in the browser (localStorage) the first time they open a talk. Votes and questions are tied to it. Speakers sign in with Convex Auth 2.0.

Gotcha for the demo: two windows in the same browser profile share that id, so one window's upvote would look like the same voter. Use a private window or a second browser profile for the audience view.

## The agent build log

### Packaged as a component

The log is a local Convex component rather than a table in the app, so it can be reused. A local component is a folder with its own `convex.config.ts` that calls `defineComponent("buildLog")`, its own `schema.ts`, and its own functions. The app installs it from `convex/convex.config.ts` with `app.use(buildLog)`. `npx convex dev` generates the component's `_generated/` code. Docs: https://docs.convex.dev/components/authoring

```text
convex/
  convex.config.ts            app.use(buildLog)
  buildLog.ts                 app-side queries the /build-log page reads
  components/
    buildLog/
      convex.config.ts        defineComponent("buildLog")
      schema.ts               entries table and indexes
      entries.ts              add, list, counts, markReviewed
```

What this changes from a plain table:
- The component owns the `entries` table. The app cannot read or write it directly; it goes through the component's functions via `components.buildLog.entries.*`.
- A component's public functions are not callable from the browser. So `add` can be a public mutation inside the component, and the CLI can still call it, while the page cannot write to it. That replaces the earlier plan to make `add` an internal mutation.
- The `/build-log` page reads through small app-side queries in `convex/buildLog.ts` that call the component and return the rows. Those queries stay public and read-only.
- Keep any auth or environment-variable reads in the app, since components don't have `ctx.auth` and can't read `process.env`. The log needs neither.
- To reuse it, copy the folder into another project or publish it as an npm package later. Publishing is out of scope for this demo; a short "How to install this in another app" section in the README is enough to show it's reusable.

Expect the agent to get some of this wrong, since component boundaries are less common than plain tables. Log those snags too.

### Fields (`entries` table in the component)

| Field | Type | Notes |
| --- | --- | --- |
| `at` | number | Created time |
| `phase` | union | setup, schema, functions, auth, ui, deploy, tests |
| `feature` | string | e.g. "indexes", "Convex Auth 2.0", "scheduled functions" |
| `whoHitIt` | union | agent, me |
| `task` | string | What was being attempted, one sentence |
| `whatTried` | string | What the agent (or you) did first |
| `error` | optional string | The error text or the wrong behavior, trimmed |
| `docsConsulted` | array of strings | URLs the agent actually read, if known |
| `docsAnswered` | union | yes, partly, no, did-not-look |
| `cause` | union | docs-gap, docs-unclear, docs-outdated, agent-ignored-docs, product-bug, missing-feature, my-prompt, tooling-or-env, other |
| `resolution` | string | What finally worked |
| `suggestedFix` | optional string | The docs change or product change you would make, one line |
| `timeLostMinutes` | optional number | Rough guess is fine, label it as a guess |
| `evidence` | optional string | Commit SHA, log excerpt, or a link |
| `reviewed` | boolean | True only after you have read the entry and agree with its `cause` |

Indexes: `by_at`, `by_cause_and_at`, `by_reviewed_and_at`.

The `cause` field is the one that matters. It asks: does this need a clearer explanation or a change to the product? You make that call, not the agent. Entries the agent writes stay `reviewed: false` and show a badge until you confirm them.

### How entries get written

- Add a short section to `AGENTS.md` (below the Convex-managed section, not inside it, because `npx convex ai-files update` rewrites that part). It tells the agent: when you hit an error, a surprise, or a wrong first attempt, log it before fixing it, using `npx convex run` with the component's `add` function (check the exact function path `npx convex dev` generates for the component). `add` is public inside the component, but component functions aren't callable from the browser, so visitors can't write to the log.
- The Convex MCP server's `run` tool can call the same function if you prefer that to the CLI.
- You add your own entries the same way, with `whoHitIt: "me"`.
- Do not log typos and trivial lint errors. Log anything that cost real time, contradicted the docs, or showed the agent didn't know something about Convex.
- Honest limit: the log is only as complete as the agent's discipline. Skim the session at the end and add what it missed. Say that in the write-up.
- Backup: run `npx convex export` or a small script at the end and commit a `BUILD_LOG.md` to the repo, like Bill Buster's `hackathon.md`, so the evidence outlives the deployment.

### The live view (`/build-log`)

- Newest first, paginated, updates live while the agent works
- Row: time, phase, feature, a colored `cause` chip, `docsAnswered`, one-line task. Click to expand error, resolution, suggested fix, evidence.
- A counter strip at the top: how many entries per cause. This is the chart that makes the case study.
- A filter by cause, and a "reviewed" badge

### Baseline run (the experiment)

Before you help at all, give the agent the app brief and let it build the first pass with only the Convex AI files and MCP server for context. Save that prompt unedited and put it in the repo. The first pass is where most of the interesting entries will come from. Note which agent and which Convex package version you used, and the date.

## Build order

Each step ends with something you can run.

1. **Setup (about an hour).** New repo, `npm create convex@latest` (React + Vite), install the AI files and the MCP server, record the agent, version, and baseline prompt. Log whatever goes wrong here. Done when: `npx convex dev` runs and the template page loads.
2. **Build log first, as a component.** `convex/components/buildLog/` with its schema, `add`, `list`, and `counts`; install it in `convex/convex.config.ts`; add the read-only app queries and the `/build-log` page. Done when: adding an entry with `npx convex run` makes a row appear on the page. From here on, everything gets logged.
3. **Schema and indexes** for talks, questions, votes. Done when: it pushes with validators and the indexes exist.
4. **Audience view.** Join by code, ask, list live. Done when: a question typed in one window shows up in another within a second.
5. **Upvotes.** Toggle, one per voter, `voteCount` kept in sync, optimistic update. Done when: three voters can upvote and the order changes live in both windows. Try the burst-of-votes test here.
6. **Speaker view and auth.** Convex Auth 2.0 sign-in, create a talk, mark answered, hide, open/close intake, server-side authorization. Done when: an audience window cannot call the speaker mutations.
7. **Scheduled auto-close** (cut first if short on time).
8. **Deploy.** Production deployment and hosting (Bill Buster used `@convex-dev/static-hosting`, so you already know that path; docs: https://docs.convex.dev/production/hosting/). Make sure `/build-log` is readable without signing in. Done when: the live URL works from your phone.
9. **Tidy.** README with the demo link, the repo layout, and a link to the build log. Seed a sample talk so a visitor sees something. Delete any secrets from the log entries.
10. **Record**, then **write the case study** (below).

## Demo video (aim for 2 to 3 minutes)

[Watch the published walkthrough](https://youtu.be/PrWpuk5rGHA) · [Chapters, transcript and captions](video/issue-13/delivery.md)

The original plan follows. The recording shows the findings supported by the evidence, including a mistaken test assumption.

Layout: audience view in a private window on the left, speaker view on the right, build log in a third window you switch to. Screen record at 1080p. Use the same style as the Bill Buster video (voiceover, no fancy editing).

1. About 15 seconds: what it is, and that you built it with a coding agent while logging what the agent got wrong.
2. Audience window submits a question. Point at the speaker window: it is already there.
3. Submit two more. Upvote from the audience window, and show the order change on the speaker side.
4. Speaker marks one answered. The audience window moves it to Answered.
5. Switch to `/build-log`. Show the cause counter and open three entries, ideally one docs gap, one product issue, and one agent mistake. Read each in a sentence.
6. Finish on what you would change in the docs. Do not edit out the failures.

Also record a 20-second vertical clip of the phone view for X, if you want one. Your call.

Deliver: the video, the live link, the repo, and the case study link.

## Case study structure (modeled on the Chromatic one)

Your Chromatic page has a pattern: a plain sentence-style title, a one-line summary, a Role / Stack / Timeline / Scope block, a hero screenshot with a caption, then "Where I started", a numbered workflow, "Under the surface", "Decisions and tradeoffs" (each with Why, The tradeoff, Notes & evidence), "What the evidence says" with items marked verified and dated, "What I learned", and open questions. Use the same shape.

- **Title:** a sentence that makes a claim. Options: "What my coding agent got wrong about Convex, and whose fault it was" or "Where the agent got stuck on Convex". Pick the one you would say out loud.
- **Summary line:** what you built, how, and what you learned about the docs.
- **Role:** Product owner and reviewer, with agent-led implementation (same as Chromatic, if true).
- **Stack / Timeline / Scope:** Convex, Convex Auth 2.0, React, Vite, the agent and version; exact dates; scope says what it is not (not a load test, not a security review).
- **Hero image:** the audience and speaker windows side by side, or the build-log counter strip.
- **Where I started:** Bill Buster. You built it fast for a hackathon, logged the friction in `hackathon.md`, and wanted to do it again slowly, on the current Convex, with the logging built in from the start. Link the Bill Buster log.
- **Following the workflow:** numbered: brief the agent, it builds, it hits a snag, it logs it, I classify it, we fix it or work around it.
- **Under the surface:** the app (realtime list, votes, speaker view), the log as a component and why it was split out for reuse, and the log schema and why `cause` exists.
- **Decisions and tradeoffs:** three or four, in your Why / The tradeoff / Notes & evidence format. Candidates: a component versus a plain table for the log; denormalized `voteCount` versus counting votes; per-browser audience ids versus requiring sign-in; the cause categories; keeping the log in Convex plus a committed markdown export.
- **What the evidence says:** the counts per cause, linked to commit SHAs and the docs pages checked on a stated date. Mark each claim verified or "from my notes only", as you did on the Chromatic page.
- **If I owned these docs:** a ranked list of the docs changes the log supports, each tied to a log entry. This section is not in the Chromatic page, so it is the one addition.
- **What I learned** and **Open questions.** Include what you could not test.

If any log entry is a real docs gap or product bug, report it to Convex as an issue or docs fix and link it in the write-up. That is stronger evidence than describing the problem. Check how Convex wants docs issues reported before you do, and do not file anything without deciding to yourself.

## Open questions for you

1. Which coding agent do you want to use for the build (you have used Codex)? The write-up should name it and its version.
2. Is the working title fine, or do you want something else?
