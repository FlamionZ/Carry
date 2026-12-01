# Kiroween 2026 submission kit

Submit CARRY in **Resurrection** by **5 December 2026 at 05:00 WIB** (4 December at 2:00 p.m. PST). The five judging criteria carry equal weight. [Official rules and judging criteria](https://kiroween.devpost.com/rules)

## Submission materials

| File | Use |
|---|---|
| [Devpost text](devpost.md) | Project fields, judging instructions, and the Kiro write-up link. Add the public YouTube URL. |
| [Demo video (MP4)](demo/carry-kiroween-demo-google-tts.mp4) | 2:19 browser recording with Google narration, a virtual camera, and [English subtitles](demo/carry-kiroween-demo-google-tts.en.srt). |
| [Demo video script](video-script.md) | Shot list and English narration for a three-phone demo at about 2:50. |
| [Devpost thumbnail](gallery/00-devpost-thumbnail.png) | 1200 × 800 PNG for the Project Overview. |
| [Gallery](gallery/) | Five screenshots from the real PWA running in isolated browser profiles. |
| [Judge testing guide](../../TESTING.md) | One-browser offline check and the full round trip on one laptop. |
| [Kiro write-up](../../KIRO.md) | The specs, steering, hook, agents, and the protocol bug caught by property-based testing. |
| [Blog draft](blog-post.md) | A practical account of a bug found while building with Kiro. |
| [Social drafts](social-post.md) | Two posts with the required hashtag at the start. |

## What to show the judges

| Criterion | Evidence to put on screen |
|---|---|
| Potential Impact | The changed meeting point and the volunteer on the other side of a crowded campus venue. |
| Technological Implementation | One protocol rule from the Kiro spec, the regression test for the encoding bug, and the hook that runs it on saves. |
| Design | Readable QR frames, the **Acknowledged** label, and both directions in the Ledger. |
| Innovation / Idea | The update travels through an intermediate device. A signed acknowledgement comes back, reviving FidoNet-style store-and-forward by hand. |
| Presentation | Show the offline controls, the same Change reaching a third phone, and the author receiving the acknowledgement in under three minutes. |

## Gallery order

Use the [3:2 thumbnail](gallery/00-devpost-thumbnail.png) for the Project Overview. Add the five app captures to the Image Gallery. [Devpost image guidance](https://help.devpost.com/article/126-know-your-submission-steps)

1. [Ledger](gallery/05-ledger.png) — Alex sees Chris's acknowledgement and the two directions of travel.
2. [QR frames](gallery/02-qr-frames.png) — a signed, encrypted Change ready for the next phone.
3. [Relay journey](gallery/03-received.png) — Chris sees the same Change after Sam carries it onward.
4. [Acknowledged](gallery/04-acknowledged.png) — the state on Alex's phone after scanning the return packet.
5. [Welcome](gallery/01-welcome.png) — the Kiroween night theme and offline readiness.

The screenshots use demo data and the frame-text fallback. Use the phone cameras in the public demonstration video.

## Before submitting

- [ ] Open the [live app](https://carry-beu.pages.dev/settings) and verify its build in Settings. Use that same version for the video.
- [ ] Open the [GitHub repository](https://github.com/FlamionZ/Carry) while signed out. Check that the MIT licence and the `.kiro` directory are visible.
- [ ] Rehearse the outward relay and return acknowledgement on three phones with Airplane Mode on and Wi-Fi off. Record the device models, build, frame sizes and results in your rehearsal notes. [Demo plan](../DEMO_PLAN.md)
- [ ] Upload the video as **Public** on YouTube. Play the link in a signed-out window. Add it, the live app, the public repository and the project information to the Devpost submission.
- [ ] Complete the eligibility fields with your actual details. Keep the app and repository accessible during judging. Submit the entry from your Devpost account. [Kiroween submission](https://kiroween.devpost.com/)

## Bonus entries

- **Best Demo** considers eligible submissions automatically. Show the full physical handoff and returned acknowledgement in the video.
- **Bonus Blog** requires a public post on a third-party blog platform during the submission period. Keep the Kiroween 2026 statement and add the published URL to Devpost. [Blog draft](blog-post.md)
- **Social Blitz** requires a public post during the submission period that starts with **#KiroweenHackathon26**. Share what Kiro changed in your workflow and add the public URL to Devpost. [Social drafts](social-post.md)
