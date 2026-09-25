# Guess, Check & Equations Quest · Grade 7

Same architecture, UI/UX and audio pipeline as the Circumference module — new topic, new content.

## Run
```bash
npm install        # only if node_modules is missing / for a non-Windows machine
npm run dev        # http://localhost:3000
npm run build      # production build → dist/
```

## Audio (ElevenLabs · Alice · eleven_multilingual_v2)
Key is stored in `.env.local` as `VITE_ELEVENLABS_API_KEY` (git-ignored). Read `audio_generation_pipeline.md`.

1. **Pre-generate the narration once** (recommended – zero latency, no key needed at runtime):
   ```bash
   npm run generate-audio      # writes public/assets/audio/*.mp3  (31 lines, skips unchanged ones)
   npm run generate-audio -- --force   # regenerate everything
   npm run clean-audio         # delete mp3s no longer referenced in src/audioMap.js
   ```
2. Playback order in the app: static mp3 → live ElevenLabs request (if a key is present) → browser voice.
3. To edit narration: change the text in `src/audioMap.js` (and the matching on-screen text), then re-run `npm run generate-audio`.
4. Before publishing the site, generate the mp3s, then **remove the key from `.env.local`** and rebuild — a `VITE_` key is bundled into browser code.

## Content map
| Phase | What's new |
|---|---|
| Wonder | "Can you find my secret number?" — 7 smart guesses for 1–100 |
| Story (8 slides) | Smart guessing → Guess/Check/Improve → tables → what is an equation → guess & check on equations → squeeze & zoom → algebra → lab |
| Simulate | **Station 1** Balance Lab (Mystery Bag Balance · Hot & Cold Meter · Ticket Booth Table) · **Station 2** Guess Lab (Build the Table · Squeeze the Zone · Decimal Zoom-In) · **Station 3** Equation Solver (Coin Jar Detective · Savings Race · Mystery Rectangle) |
| Practice | 10 worlds, procedural questions (`src/mathData.js`) |
| Reflect | Same scoreboard + reflection |
