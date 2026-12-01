# The protocol test that caught a broken QR rejection

*I'm writing this as part of the Kiroween 2026 hackathon, where I'm entering CARRY in the Resurrection category.*

Imagine the meeting point moving halfway through a crowded campus event. The group chat is stuck loading, but a volunteer who knows about the change is already walking toward the new spot.

That is how a message moves in CARRY. A phone encrypts and signs the update, then shows it as QR frames. Another phone scans it and can relay the encrypted packet to a third. When the recipient sends an acknowledgement, a volunteer carries it back the same way. I borrowed the store-and-forward pattern from dial-up FidoNet and used people to make the handoffs.

## What the first build left open

I built the first version in Kiro IDE from the architecture, security and protocol documents. Once the app could move a packet, I needed a repeatable way to protect that behavior across sessions. A malformed frame should be rejected before it can display a message. A relay must preserve the author's ciphertext and signature. The author should see **Acknowledged** only after scanning the reply.

I wrote those rules into Kiro steering and used a spec to turn the relay and acknowledgement flows into tickets. The custom Protocol Engineer and Security Reviewer agents loaded the same steering files. That gave each new session a concrete verification order and the product's exact status vocabulary. [Protocol steering and Kiro workflow](https://github.com/FlamionZ/Carry/blob/main/KIRO.md)

## A property found the case I missed

One fast-check property changed one character at a time in signed packet data and asked for a clean rejection. It found malformed Base64URL that reached the decoder and produced a generic exception. The UI should have received a CARRY protocol error with a reason the person scanning could understand.

Kiro helped turn the reduced case into a regression test. The fix sends decoding failures through the application's protocol error handling. The save hook now runs that test whenever protocol code changes, alongside two frozen sets of packet examples. The frozen examples check whether a change would break a phone running an older build. [Regression fix](https://github.com/FlamionZ/Carry/commit/c0ef346) · [Kiro save hook](https://github.com/FlamionZ/Carry/blob/main/.kiro/hooks/protocol-check-on-save.json)

That changed how I work with an agent. I can hand off a change to the scanner or Ledger and still ask specific questions of the result. Can an older packet open? Does a damaged one get a clear rejection? Does an acknowledgement count only after it makes it home? Those checks live with the code, where the next session can run them again.

## Try the handoff

Open CARRY on each phone while online first. After the app shows **Offline-ready**, turn off the connection and pass a Change to the next phone. Carry the acknowledgement back and open the Ledger on the author's phone. The same flow can be tested in browser profiles using the frame-text fallback. [Open CARRY](https://carry-beu.pages.dev) · [Judge testing guide](https://github.com/FlamionZ/Carry/blob/main/TESTING.md)
