# CARRY demo video

Target **2:50**. Film the app on three phones. Label them **A · Alex**, **B · Sam** and **C · Chris** on slips of paper beside the screens. Keep the phones in those positions so the audience can follow each handoff.

## Before recording

1. Use fresh browser profiles or dedicated demo devices. Set up the display names, open the same CARRY build on each phone while online, and wait for **Offline-ready**. Record the build shown in Settings.
2. Raise screen brightness and check focus and camera permissions. Use a short message and the default QR frame size for the first rehearsal. If the camera struggles to resolve the frames, test a smaller size and confirm that the return acknowledgement still fits.
3. Film the Airplane Mode controls with Wi-Fi and mobile data off. Reopen CARRY from cache. Keep all three phones offline through the join, message relay and returned acknowledgement.
4. Record the complete handoffs before cutting the video. Add a small **2× speed** caption to any sped-up scan. Hold the text and final status at normal speed so they can be read.

## Shot list and narration

| Time | Show | Say |
|---|---|---|
| 0:00–0:10 | All three phones and a small caption reading **Meeting point moved · North gate, 4:15**. Cut to a physical QR scan. | “The meeting point changed. The campus network is jammed. Alex needs to get that update to a volunteer across the venue.” |
| 0:10–0:25 | Show **Offline-ready** and the Airplane Mode controls on A, B and C. Reopen CARRY. | “I opened CARRY once on each phone so it could cache the app. All three phones are now in Airplane Mode, with Wi-Fi off.” |
| 0:25–0:36 | A, B and C in a wide shot. Bring in a simple **A → B → C** overlay. | “Dial-up FidoNet held mail until the next computer could take it. CARRY brings back that handoff. The people in the room carry it.” |
| 0:36–0:57 | A shows **Invitation**, B shows **Join request**, A compares fingerprints and taps **Approve**, B scans the approval. Overlay **Chris joins the same way** if the second join is cut. | “Alex creates Campus Volunteers. Sam requests to join by QR. Alex compares fingerprints. The approval passes the community key, encrypted for Sam's phone.” |
| 0:57–1:20 | A selects **Change**, enters **Meet at the north gate at 4:15.**, and taps **Create packet**. B scans the cycling QR and opens the Change. | “Alex writes the change. CARRY signs it, encrypts it and displays it in QR frames. Sam scans them and sees where to meet.” |
| 1:20–1:40 | B taps **Relay this packet**. C scans with no QR visible from A. Hold on the same text at C and the **Relay journey**. | “Sam carries the same encrypted packet to Chris, adding a signed record of that hop. Chris sees the same change on a third phone.” |
| 1:40–2:05 | Briefly show **Shown** on A. C taps **Acknowledge**, B scans and relays it, and A scans. Hold the **Acknowledged** badge on A. | “Now Chris acknowledges. Sam carries the answer back. Watch Alex's phone. It switches to Acknowledged when Alex scans Chris's reply.” |
| 2:05–2:18 | A opens **Ledger**. Hold **1 member acknowledged** and both directions of travel in the same shot. | “Alex's Ledger has the change and Chris's reply. You can follow the message there, and the acknowledgement back.” |
| 2:18–2:43 | Show the Kiro protocol spec, the regression test in `src/application/protocol.test.ts`, and the hook and test results. Use readable close-ups. | “A Kiro spec defined how scanned packets should be checked. A property test found a malformed encoding that raised the wrong error. We turned that case into a regression test. The Kiro save hook runs it alongside the frozen packet examples.” |
| 2:43–2:50 | End card with the CARRY mark, **Kiroween 2026 · Resurrection** and **carry-beu.pages.dev**. | “Carry the update. Bring the acknowledgement back.” |

## Upload

- Play the full export at normal speed. Confirm that it is under three minutes and the video shows the same short message on A, B and C.
- Use the app's own mark and original or cleared audio. Include captions for the narration.
- Upload the demonstration to YouTube with **Public** visibility. Play the public link in a signed-out window before adding it to Devpost.
