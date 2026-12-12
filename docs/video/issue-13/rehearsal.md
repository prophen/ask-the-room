# Rehearsal record — December 12, 2026

Historical preparation record. See [delivery notes](delivery.md) for the final
capture, publication and checks. Pending recording findings remain local.
No review decisions were made during rehearsal.

## Observed

- Read/link issue #13 and required project scope/design/acceptance documents.
- First export failed locally because node_modules was absent. Preserved original
  finding locally before npm ci.
- npm ci succeeded; then npm run log:export and the production-configured verifier
  passed: 35 records, nine reviewed, zero queued explain-more requests, 11 history
  events, 34 reconciled original inputs. Export time: 2026-12-12T16:59:58.065Z.
  This supersedes the handoff's two-reviewed/four-history count. No pending
  explanation notes exist in that read. Snapshot/BUILD_LOG preserve new reviews.
- Dependency failure is locally resolved by this successful export/verification.
  Its original JSON remains unchanged. Publishing the pending finding and an
  entries:resolve update requires production write approval; neither was run.
- Default browser profile opened production /t/SAMPLE/speaker and showed the
  sign-in form, not an authorized speaker session. No credentials were entered.
- Incognito opened /t/SAMPLE. Observed open intake, five unanswered questions
  (four labeled seeded questions plus the labeled release-verification question),
  each showing zero votes, and a collapsed Answered section. No sample mutation.
- Public /build-log showed nine reviewed out of 35. Filtered Outdated docs and
  expanded Component pagination guidance's evidence. Page snapshots reported no
  console errors. This confirms these interactions, not all frontend behavior.
- A single snapshot call after opening a second tab required an explicit tabId;
  retried with the returned incognito tab ID. This was a driver-selection mistake,
  not an app failure.
- Current selected packets: pagination reviewed; production error-text assumption
  reviewed; component-ID exception unreviewed. Recheck before the final take.
- Narration draft is approximately 329 words: about 132 seconds at 150 words per
  minute, leaving about 33 seconds for actions/holds within a 2:45 target. This is
  a reading-time estimate, not a timed spoken rehearsal.

## Recorder check

Raw local artifact: artifacts/issue-13/recorder-check-silent.mp4 (24.500233s,
1,276,247 bytes). SHA-256:
`3f4b43813d011d2ca541eafbe6f888962ba351d8ed8d25b58edfe8b331cc586f`.

The recorder captured only the public log; no login fields, private screens or
secrets were part of the capture sequence. Full frame-by-frame privacy/playback
acceptance is still outstanding. These are local artifact paths, not hosted
public links. Raw media are kept outside Git; do not publish this check as final.

ffprobe confirms H.264 video at 1920×1080 with no audio stream. The inspected
20-second frame has soft small text. Decoding reports non-monotonic DTS warnings
despite exit 0; the unusually reported frame rate is not a claim of actual FPS.
Dimensions alone do not prove native capture detail. Earlier conversational
wording “native 1920×1080” was too strong; only encoded dimensions are confirmed.
Recorded this observation locally before trying a different capture size.

Next capture check: enlarge browser text or use a higher-detail capture source,
then inspect actual text and timestamps again. Do not attempt to recover detail
by upscaling the existing file. Simultaneous two-tab recording and alignment have
not yet been verified. A separate narration track is necessary.

## Required inputs and acceptance gates

- Nikema granted fresh authorization for the narrowly scoped dedicated production
  demo talk in shot-list.md on December 12, 2026. That prerequisite is complete.
- Existing owner's sign-in, supplied through the private credential card. Never
  create/promote an account or retrieve old-thread secrets.
- Narration choice is confirmed: Nikema's existing ElevenLabs cloned voice.
  Exact clone selection and authenticated account access remain pending.
- Before hosted sharing, an authorized upload destination. Preparing assets does
  not authorize social posting or distribution.
- Final video must pass full playback, readable text, actual audio/caption sync,
  duration and privacy checks before #13 acceptance can be checked off.

No new app code, deployment, production seed/reset, real finding approval,
physical-device test, load test, security audit or #14 case study is claimed.

A second read-only recorder check enlarged the page to 150% using page zoom;
encoded dimensions remain 1920×1080, duration 7.095167s, no audio. Inspected its
4-second frame: larger text is easier to read but still visibly soft, so this
has not resolved the capture-quality finding. Files are
artifacts/issue-13/recorder-zoom-check-silent.mp4 and
artifacts/issue-13/recorder-zoom-check-frame.png. No deployed styles or content
were edited; the temporary tab was closed after the check.
