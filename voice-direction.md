# Voice direction: dramatic documentary narration

Give this file to the voice actor or TTS together with `script.txt`. Deliver ONE file: `public/voice.mp3`.

**Overall:** low, close-up, hushed, like a nature documentary revealing a secret. Quiet awe at the start, rising wonder through the crystal lines, a swelling "wow" at the flashes, then a soft, fading close. Not a flat read, not a shout.
**Pace:** about 2.4 to 2.6 words per second. Slow on the crystal lines (4 to 7), slightly quicker on "one by one" and "again", slowest on line 11.
**Pauses:** about 0.45 s between lines. Hold an extra half-second of silence BEFORE the two hero words (marked ◆) so the sound effect can land: no narration for about 0.5 s around each.

| # | Line | Direction |
|---|---|---|
| 1 | Glow-in-the-dark paint stores light, then releases it slowly. | Hushed intrigue. Stress **stores**, then ease into **slowly**. |
| 2 | The paint contains a special powder. | Conspiratorial, a smile in the voice. Stress **special**. |
| 3 | It is usually strontium aluminate with a little europium. | Precise, calm. Stress **a little**: small and light. |
| 4 | Light hits the powder. | Short and crisp. |
| 5 | Some electrons absorb the energy and jump to a higher level. | Rising line. Stress **jump**; lift on **higher**. |
| 6 | There, they get caught in tiny flaws in the crystal. | Slow, close, almost whispered. Stress **caught**. |
| 7 | These flaws are missing or misplaced atoms. | Clear and measured: **missing** (lower), **misplaced** (a touch brighter). |
| 8 | Slowly, the electrons escape one by one. | Very slow on **Slowly**; tick off **one by one**. |
| 9 | Each electron gives off a tiny flash of light as it falls back. | ◆ Pause before **flash**; say it like a reveal. Fall in pitch on **falls back**. |
| 10 | Millions of tiny flashes look like a steady glow. | Build wonder on **Millions**; settle warmly into **steady glow**. ◆ Leave a beat after it. |
| 11 | As the trapped electrons run out, the glow fades. | Slowest line. Let the voice fade on **fades**. |
| 12 | Put it back in the light, and it charges again. | Brightening, a hint of a smile. End on a lift: it loops. |

After recording: transcribe with Whisper (word timestamps), save as `whisper.json`, then `npm run retime`.
