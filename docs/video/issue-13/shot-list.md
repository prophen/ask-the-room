# Shot list and recording runbook

Original plan for [issue #13](https://github.com/prophen/ask-the-room/issues/13).
See [the published walkthrough](delivery.md) for actual timings and results.

1920×1080 final H.264 MP4, audible narration, 2–3 minutes, transcript and SRT/VTT
sidecars. Plain screen capture, consistent with docs/demo-plan.md; retain Margin
typography and blue human-action marks. No generated UI, fake realtime animation,
invented review, music, vertical clip, posting or case study.

| Time | Picture and action | Proof / hold |
| --- | --- | --- |
| 0:00–0:17 | Home, then audience and speaker | Establish actual production app; omit sign-in from footage. |
| 0:17–0:42 | Audience left, speaker right; submit first labeled question | Keep continuous capture from submit to remote arrival; no refresh or time compression. |
| 0:42–1:02 | Submit two more, upvote the ranking question | Show pre-vote order, actual click, and changed order in both profiles. |
| 1:02–1:17 | Speaker marks only that new question answered | Show audience unanswered removal, then expand Answered. |
| 1:17–1:35 | Public build-log header and category counters | Read actual states; mention synthetic fixture; do not imply all records are findings. |
| 1:35–1:53 | Filter Outdated docs, open Component pagination guidance evidence | Focus text and recorded backend result; saved clear-and-fair review is preexisting. |
| 1:53–2:08 | Filter Unclear docs, open Component ID exception missing from expert skill | Show proposed cause and uncertainty. Recheck review state before narration. |
| 2:08–2:23 | Filter Other, open Production smoke expected development error text | Show corrected assertion and test limits, not a product-bug label. |
| 2:23–2:45 | Actual review explanation and pagination packet | Explain three responses without saving one; close with specific proposed docs fix. |

## Approved production actions

Nikema explicitly approved this dedicated talk and recording activity in chat on
December 12, 2026. She selected her existing ElevenLabs cloned voice for narration.
Use that voice, not an alternative local or provider preset. Credentials and the
exact existing clone still need to be available before execution.

Create one dedicated talk titled “Demo recording — Ask the Room walkthrough”
under the existing known owner, then submit only the three labeled questions in
script.md. Toggle only this recording's vote(s), mark only its ranking question
answered, and close this new talk's intake after capture. Keep its questions as
clearly labeled demo activity; do not delete data. No SAMPLE reset or change,
other fixture change, account/role/credential change, evidence write, deployment,
or review decision is proposed.

This isolates the take from shared SAMPLE visitors and avoids having to manufacture
ranking against existing votes. A rehearsal may use the same new talk, but record
its actual state; if a fresh take requires more questions, label them and obtain
scope for that rather than resetting production. Do not reuse existing private
credentials from another thread. Default profile currently has no owner session.

## Capture procedure

1. Sign in off-record using the existing owner; never record form entry, passwords,
   secrets cards, browser storage, developer tools or unrelated desktop windows.
2. Use Default for speaker and Incognito for audience. Two tabs in one profile
   are not independent voters. Join the exact same newly created talk.
3. Verify two-profile capture support. T3 records one tab per file, so record both
   at 960×1080 and align using their recorded start times plus a visible event.
   Combine them side by side at native resolution; inspect readable text before
   the final take. If simultaneous recording is unsupported, use a real desktop
   window capture or clearly labeled sequential views. Do not fake simultaneity.
4. Keep both recordings running across submit, vote and answer. Leave idle handles
   before/after actions. Keep each raw file below T3's 50 MiB cap. Public-log
   segments can be separate 1920×1080 takes, cut between entries.
5. Rehearse narration and action pacing together. Trim navigation dead time only;
   do not hide a failure or remove a delay while calling the sequence realtime.
   If an action fails, log it before correction and retain the raw take.
6. Record narration after picture timings settle, or use a live mic in a recorder
   that supports it. T3's tested recording has **no audio track**. Synthetic
   narration will use Nikema's existing ElevenLabs clone as explicitly requested.
   Do not create a new clone or substitute a different voice.
7. Transcribe the actual spoken track, align captions, check proper nouns, and
   proofread every cue against playback. The script is not an actual transcript.
8. Export and check codec, 1920×1080 dimensions, 120–180s duration, an audible
   audio stream, sync, readable packet text and no private frames. Inspect the
   entire export, not just representative stills. Save raw provenance and hashes.
9. Deliver MP4, transcript, SRT/VTT and artifact links with live demo/repository.
   Hosted upload/distribution requires an authorized destination; local file links
   alone are not publicly shareable hosted links. Leave issue open until accepted.

## Evidence ledger

The authoritative public snapshot is docs/build-log-snapshot.json. The following
are stable entry IDs, not assumed deep-link routes:

| Entry | Finding and statement supported | Limit to preserve |
| --- | --- | --- |
| j974hx5df06mkz072swf05jcth8kxq9m | Component pagination guidance; installed instructions conflict; recorded dev checks passed | Runtime 1.51.2; upstream fix/release transition unverified; original backend check has session-note provenance. |
| j970jm8z07bj91w1vnjc1z3n2d8kywqd | Component ID exception missing from expert skill | Installed-instruction comparison; not proof of an upstream defect or cause of an earlier mistake. |
| j97cfsqvcrx8thdam658mvka3d8kzq61 | Production smoke expected development error text | Positive and negative scoped checks; no exhaustive security audit. |

Read sources: AGENTS.md; docs/demo-plan.md; docs/experiment.md; design/README.md;
docs/issue-12-release.md; docs/issue-11-acceptance.md; the issue body; current public
packets; installed authoring pagination/ID sections; installed error-handling
guide; relevant installed create-component/expert skill lines. This is a recorded
build, not a controlled baseline experiment. Three representative entries do not
measure category prevalence or establish a product defect.
