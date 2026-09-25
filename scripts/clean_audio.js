/* =========================================================================
   AUDIO CLEANUP  —  node scripts/clean_audio.js
   Deletes any .mp3 in public/assets/audio/ that is no longer referenced by
   src/audioMap.js (e.g. after you edit or remove a line of narration).
   ========================================================================= */
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'public', 'assets', 'audio');
const MANIFEST = path.join(AUDIO_DIR, '.manifest.json');

const { AUDIO_MAP } = await import(pathToFileURL(path.join(ROOT, 'src', 'audioMap.js')).href);
const valid = new Set(Object.values(AUDIO_MAP).map(e => path.basename(e.file)));

if (!fs.existsSync(AUDIO_DIR)) {
  console.log('Nothing to clean — public/assets/audio/ does not exist yet.');
  process.exit(0);
}

let removed = 0;
for (const file of fs.readdirSync(AUDIO_DIR)) {
  if (file.endsWith('.mp3') && !valid.has(file)) {
    fs.unlinkSync(path.join(AUDIO_DIR, file));
    console.log(`🗑  removed ${file}`);
    removed++;
  }
}

// drop stale manifest keys too
if (fs.existsSync(MANIFEST)) {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  for (const key of Object.keys(manifest)) if (!AUDIO_MAP[key]) delete manifest[key];
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
}
console.log(`Done. Removed ${removed} orphaned file(s).`);
