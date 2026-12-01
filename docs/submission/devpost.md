# Devpost submission

| Field | Value |
|---|---|
| Project name | CARRY |
| Category | Resurrection |
| Tagline | When campus Wi-Fi drops, carry a private update by QR and bring a signed acknowledgement back. |
| Live app | https://carry-beu.pages.dev |
| Public source | https://github.com/FlamionZ/Carry |
| Demo video | Paste the public YouTube URL here after upload. |

## Inspiration

The meeting point at a crowded campus event moves to the north gate. The volunteer group chat is stuck loading. One person has the update and is already walking that way.

Dial-up FidoNet let computers hold mail until they could pass it to the next machine. CARRY revives that practice for people carrying phones across a venue. A volunteer takes the update to the next phone. Another volunteer can carry it onward.

## What it does

Open CARRY once on each phone and wait for **Offline-ready**. An administrator can then create a private community offline. To join, a volunteer scans an invitation and shows a join request. The administrator compares fingerprints and returns an approval with a signed certificate and a community key encrypted for that device.

Alex writes a **Change** asking volunteers to meet at the north gate at 4:15. CARRY signs and encrypts it and displays it as a sequence of QR frames. Sam scans the frames, reads the change and relays the same encrypted packet to Chris. Each recorded relay adds a signed entry. Chris's device labels a relay as unknown if it lacks the certificate needed to verify that hop.

Chris taps **Acknowledge** and carries the reply back through Sam. Alex's message switches to **Acknowledged** when Alex scans that reply. The **Ledger** shows who acknowledged and what Alex's phone can verify about the journeys there and back. Every handoff is made by a person.

## How we built it

CARRY is a React and TypeScript PWA. Dexie stores packets and keys in IndexedDB. Workbox caches the application on the first online visit. Web Crypto encrypts and signs the packets, and ZXing reads the QR frames. The exchanges use local storage and the camera.

We built the initial app in Kiro IDE from the architecture and protocol documents. We then used two Kiro specs and 13 tickets to define community coordination and the Kiroween edition. The protocol steering file gives implementers a fixed verification order for scanned packets. The Protocol Engineer and Security Reviewer agents use the same rules. A save hook runs TypeScript and the test suite when protocol code changes. Two frozen sets of packet examples check that the wire format still works across app versions. The context7 power supplied the Tailwind documentation for the theme. [Kiro write-up and repository evidence](https://github.com/FlamionZ/Carry/blob/main/KIRO.md)

## Challenges we ran into

A property-based test found that a malformed packet encoding produced a generic exception. The app now rejects it with a protocol error, and the case became a regression test. QR reliability took a separate fix. Some frames rendered sharply but ZXing still could not read them, so CARRY tests a rendered frame and retries with a different QR mask when needed.

## Accomplishments that we're proud of

The same Change can reach Chris after two handoffs, then Alex can see Chris's acknowledgement after two more. The night theme makes this easy to follow in a demo, with white QR surfaces in both themes and a text label alongside every status color.

## What we learned

A rule in a spec became more useful once a test could fail when we broke it. Using Kiro's steering, specs and hook together gave each protocol change a check we could repeat across sessions.

## What's next

Run the same handoff with campus event volunteers and measure how long updates take to arrive and come back acknowledged. Use those observations to tune frame sizes and camera guidance.

## Testing instructions for judges

Start with the one-browser check to see CARRY reopen and create a QR packet offline. The three-profile walkthrough takes one laptop through real membership approval, the outward relay and the return acknowledgement using the frame-text fallback. [Open the judge walkthrough](https://github.com/FlamionZ/Carry/blob/main/TESTING.md)

## Built with

React, TypeScript, Vite, Tailwind CSS, Dexie, IndexedDB, Web Crypto, Zod, ZXing, qrcode, Workbox, Vitest, fast-check, Playwright, Cloudflare Pages, Kiro IDE
