# Glow-in-the-dark paint (Remotion + Three.js), 720x1280, about 45 s (first-guess timing)

Script: `script.txt` (12 lines). Six scenes, five different visual setups:

| Scene | Lines | Setup | What you see |
|---|---|---|---|
| GlowHook | 1-2 | exterior, macro | lamp on, lamp off, the painted star keeps glowing; push in until the paint is grains |
| GlowFormula | 3 | flat 2D diagram | SrAl2O4 : Eu, a grid of host atoms with just two europium dots twinkling |
| GlowCrystal | 4-7 | crystal lattice, atomic | photons land, electrons jump to a higher orbit, get caught at a missing and a misplaced atom |
| GlowEnergy | 8-9 | energy levels | 20 electrons escape the trap shelf one by one, then fall to ground and flash |
| GlowField | 10-11 | glow field, atomic to macro | single flashes blend into a steady glow as the camera pulls back; a TRAPPED meter drains |
| GlowOutro | 12 | exterior again | lamp back on, the star recharges, camera returns to the first frame |

## Rules this project follows (skill section 18)
1. **Voiceover is required.** `public/voice.mp3` is not included. The render workflow fails without it. See `voice-direction.md`.
2. **Phenomenon sound effects** as well as narrative ones. The glow itself is silent, so these are sonification of the physics: lamp switch click and mains hum (bed, follows `curves.lamp`), photon "tsk", electron jump blip, trap click, glassy ping per flash, glow shimmer (bed, follows `curves.glow`). Each scene lists them in `src/data/glow.plan.json` (`phenomena`) and every one fires from the same state that draws the picture. All sounds in `public/sfx` are synthesised PLACEHOLDERS: replace them and listen-check.
3. **Visual variety**: setups, scale change, flat diagram beat and crossfade styles are in the plan and checked by `npm test`.

Sub-sentence timing (e.g. when "europium" is said on line 3) is a fraction of the line, because only sentence times come from the voice.

## Run
    npm install
    npm run sfx        # placeholder sounds + music bed
    npm run script     # script.txt + plan -> src/data/glow.json (FIRST-GUESS timings)
    # record the voiceover -> public/voice.mp3, transcribe with Whisper (word timestamps) -> whisper.json
    npm run retime     # real sentence times, then re-derives the sound cues
    npm test           # physics, sound layers, visual variety, retime
    npm run dev        # Remotion Studio (needs public/voice.mp3)
    npm run test-render   # frames 0-150 first, then npm run render
