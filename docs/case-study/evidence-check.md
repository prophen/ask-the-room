# Issue #14: evidence check for the case study draft

December 12, 2026. Prepared by Claude Opus 5.5 in T3 Code. Every check was
read-only: no production writes, review decisions, deployments, external
filing or publishing.

Afterward, at Nikema's explicit request, two upstream reports were filed:
[convex/agent-skills#41](https://github.com/convex/agent-skills/issues/41)
(pagination) and [#42](https://github.com/convex/agent-skills/issues/42)
(component ID exception).

## Live log versus committed export

Paginated the public production queries `buildLog:list`, `buildLog:counts` and
`buildLog:history` (for each entry) over HTTP against
`beaming-pika-848.convex.cloud`, signed out.

- 35 records: 34 real findings and one synthetic authorization fixture.
  9 are reviewed (all clear-and-fair), there are 0 explain-more responses, and
  the fixture has one synthetic unresolved response. There are 11 history events.
- These match what was last verified for #12 and #13, apart from the reviews
  Nikema added on December 12.
- Compared with `docs/build-log-snapshot.json` (exported 2026-12-12T16:59:58Z):
  same IDs, every entry field identical, identical histories and identical
  counts. The committed export is current, so it was not regenerated.
- Only one recovered event exists: "Is this fixed now for future builds?"
  (explain-more) on Repeated nested closed-state story layout. It is labeled as
  recovered, and a later clear-and-fair supersedes it. No review state was
  changed.

## Instruction texts

- Installed skills come from `convex/agent-skills` at `13849038`, per
  `skills-lock.json`. On December 12, upstream main was the same commit, with
  its last push on December 4. The pagination rule (`convex-create-component`
  SKILL.md:209–211), the ID rule (`convex-expert` SKILL.md:31) and the
  `db.patch` example (`references/advanced-patterns.md:94`) are all unchanged
  upstream.
- `convex@1.51.2` is in the lockfile, but `node_modules` is absent in this
  worktree. `npm pack convex@1.51.2` was unpacked in a scratch folder.
  `docs/components/authoring.mdx` lines 530–535 contain the pagination text,
  and lines 184–199 contain the string-ID text. The public
  docs.convex.dev/components/authoring page had the same pagination text that day.
- Upstream issues: no paginate issue or PR exists. #15 is precedent for format.

## Versions and attribution

The lockfile gives convex 1.51.2, @convex-dev/auth 2.1.0, static-hosting 0.2.2,
react 19.3.1, vite 8.4.2, convex-test 0.0.76, vitest 5.1.2, storybook 11.0.4 and
chromatic 18.19.1. create-convex 0.0.50 comes from `docs/experiment.md`.

**Attribution, settled December 12, 2026:** Nikema confirmed that the same
Codex harness with `gpt-6-astra` at medium effort built #3–#9, #11 and #12, and
that Claude Opus 5.5 did the video's design pass. The Convex MCP version was
never logged. `npm view convex time` shows 1.51.1 on 2026-12-02, 1.51.2 on
2026-12-09T19:53Z and nothing later, so `convex@latest` resolved to 1.51.2 for
the whole build. At Nikema's direction the draft states 1.51.2 as an inference.
The
plan's statement that Convex Auth 2.0 shipped on November 12 was not verified,
so the draft leaves it out.

## Video and images

- The local `ask-the-room.mp4` in the read-only #13 artifact folder has SHA-256
  `9d340a70…5c11e`, which matches `docs/video/issue-13/validation.json`. YouTube
  oEmbed returned the title "I Built a Live Q&A App with an AI Agent and Logged
  Where It Got Stuck" and the channel Nikema Prophet. Playback was not checked.
  The match shows this file is the final local export. Whether YouTube serves
  the same cut is inferred from #13's delivery record.
- `images/hero-audience-speaker-vote.png` (0:48) and
  `images/answered-both-views.png` (0:57.5) are frames extracted with ffmpeg
  from that file. They show the dedicated production talk CQWMPF with labeled
  demo questions, profile labels and video annotations. They contain no
  personal data or credentials.
- `images/build-log-tally.png` and `images/pagination-packet.png` are live
  screenshots from a T3 incognito preview at 1440×1000, signed out. The only
  interaction was a client-side cause filter and an evidence toggle. They
  contain no owner controls.
- Nikema approved all four images on December 12, 2026.
- The earlier `stills/` PNGs were not used, because their timestamps predate the
  final MP4.

## Observations not logged

- The app shows "1 votes" (visible in the hero frame). This is a trivial copy
  issue. Under the AGENTS.md typo rule it was not logged or fixed.
- Two of my own wrong first attempts were not logged. Both were trivial tooling
  issues unrelated to Convex. A headless Chrome `--virtual-time-budget`
  screenshot captured the loading state before the websocket data arrived. A
  history query used the argument `entryId` instead of `id`.
- No meaningful new snag was found, so no entry was saved.
