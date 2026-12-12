# Ask the Room walkthrough

[Watch on YouTube](https://youtu.be/PrWpuk5rGHA) · [Transcript](transcript.txt) · [SRT captions](captions.srt) · [WebVTT captions](captions.vtt)

Nikema Prophet demonstrates live Q&A, then shows how the team tested conflicting
instructions while building the app. The narration uses an AI clone of her voice.

| Start | Chapter |
| --- | --- |
| [0:00](https://youtu.be/PrWpuk5rGHA) | The experiment |
| [0:15](https://youtu.be/PrWpuk5rGHA?t=15) | Submit a question, vote and mark it answered |
| [0:58](https://youtu.be/PrWpuk5rGHA?t=58) | Read the public build log |
| [1:11](https://youtu.be/PrWpuk5rGHA?t=71) | Test conflicting pagination instructions |
| [1:27](https://youtu.be/PrWpuk5rGHA?t=87) | Follow a typed ID across a component boundary |
| [1:39](https://youtu.be/PrWpuk5rGHA?t=99) | Find a mistake in a production test |
| [1:52](https://youtu.be/PrWpuk5rGHA?t=112) | Decide whether an explanation is clear and fair |
| [2:06](https://youtu.be/PrWpuk5rGHA?t=126) | Improve the pagination instructions |

## Recording and evidence

[Try the public sample](https://beaming-pika-848.convex.site/t/SAMPLE) or
[explore the build log](https://beaming-pika-848.convex.site/build-log).

The recording used a [dedicated talk](https://beaming-pika-848.convex.site/t/CQWMPF)
with three labeled questions. The audience and speaker used separate browser
profiles. One vote moved a question to the top of both lists. The speaker marked
it answered and the audience opened Answered to see it again. Intake was then
closed. See the [recorded result](production-result.json).

At capture, the log included 34 findings and one synthetic permissions check.
The review scene shows the owner's options without saving a decision. The
pagination recommendation concerns the installed instructions and the version
tested. Whether the upstream guidance has changed remains open.

## Delivery checks

The [local export](validation.json) runs 144.9 seconds at 1920×1080 and 30 fps.
The video and audio decoded without errors. All 57 English cues are ordered,
fit the runtime and match the transcript. The embedded captions match the SRT.
YouTube returned the expected title and channel. These file checks cover the
local export. YouTube playback and caption availability were not verified.

Capture began after sign-in and ended before sign-out. The contact sheet and
selected frames showed the intended app and review screens. This was a sampled
visual check. Cuts remove idle time, including a recording-tool retry before the
third submission. Both panels remain visible through the Answered reveal.

The [draft script](script.md), [shot list](shot-list.md) and
[rehearsal notes](rehearsal.md) document preparation. Use the transcript and captions
above for the published walkthrough.
