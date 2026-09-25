/* =========================================================================
   OFFLINE AUDIO GENERATION  —  node scripts/generate_audio.js  [--force]
   Reads every line in src/audioMap.js, applies the per-style ElevenLabs
   voice settings (Alice · eleven_multilingual_v2) and saves static .mp3 files
   into public/assets/audio/.  Lines whose text/style did not change since the
   last run are skipped, so re-running is cheap.  Rate limit: 500 ms / call.
   ========================================================================= */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'public', 'assets', 'audio');
const MANIFEST = path.join(AUDIO_DIR, '.manifest.json');

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice — Clear, Engaging Educator
const MODEL_ID = 'eleven_multilingual_v2';

const STYLE_SETTINGS = {
  celebration:   { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:      { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:      { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:      { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:     { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:   { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true }
};

// ---- tiny .env.local reader (no extra dependency) -------------------------
function loadEnv() {
  for (const name of ['.env.local', '.env']) {
    const file = path.join(ROOT, name);
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && !line.trim().startsWith('#') && !(m[1] in process.env)) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
      }
    }
  }
}
loadEnv();
const API_KEY = process.env.VITE_ELEVENLABS_API_KEY || process.env.ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error('✖ Missing VITE_ELEVENLABS_API_KEY in .env.local');
  process.exit(1);
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const hash = (text, style) => crypto.createHash('sha1').update(`${style}|${text}`).digest('hex').slice(0, 12);

async function synth(text, style, attempt = 1) {
  const s = STYLE_SETTINGS[style] || STYLE_SETTINGS.statement;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'xi-api-key': API_KEY },
    body: JSON.stringify({ text, model_id: MODEL_ID, voice_settings: s })
  });
  if (res.status === 429 && attempt <= 4) {
    console.log(`  … rate limited, waiting ${attempt * 3}s`);
    await sleep(attempt * 3000);
    return synth(text, style, attempt + 1);
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  const force = process.argv.includes('--force');
  const { AUDIO_MAP } = await import(pathToFileURL(path.join(ROOT, 'src', 'audioMap.js')).href);
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};

  const entries = Object.entries(AUDIO_MAP);
  let made = 0, skipped = 0, failed = 0;

  for (const [key, entry] of entries) {
    const rel = entry.file.replace(/^\//, '');            // assets/audio/x.mp3
    const target = path.join(ROOT, 'public', rel);
    const h = hash(entry.text, entry.style);
    if (!force && fs.existsSync(target) && manifest[key] === h) {
      skipped++;
      continue;
    }
    try {
      process.stdout.write(`♪ ${key.padEnd(14)} [${entry.style}] … `);
      const buf = await synth(entry.text, entry.style);
      fs.writeFileSync(target, buf);
      manifest[key] = h;
      fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
      console.log(`saved (${(buf.length / 1024).toFixed(0)} KB)`);
      made++;
    } catch (e) {
      console.log(`FAILED — ${e.message}`);
      failed++;
    }
    await sleep(500); // rate-limit between API calls
  }

  console.log(`\nDone. Generated: ${made} · Up-to-date: ${skipped} · Failed: ${failed} · Total lines: ${entries.length}`);
  if (failed) process.exitCode = 1;
}

main();
