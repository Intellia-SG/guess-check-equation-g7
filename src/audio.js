/* =========================================================================
   AUDIO ENGINE — ElevenLabs "Alice" Voice ONLY
   Voice: Alice (Clear, Engaging Educator) — Voice ID: Xb7hH8MSUJpSbSDYk0k2
   Model: eleven_multilingual_v2

   Plays ONLY genuine Alice ElevenLabs audio (pre-generated static .mp3 in
   public/assets/audio/<key>.mp3, or optional ElevenLabs API if configured).
   Never uses browser speechSynthesis or synthetic oscillator audio.
   ========================================================================= */
import { AUDIO_MAP } from './audioMap.js';

export const VOICE_ID = "Xb7hH8MSUJpSbSDYk0k2";
export const MODEL_ID = "eleven_multilingual_v2";

export const STYLE_SETTINGS = {
  celebration: { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question: { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis: { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true }
};

const ENV = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
const API_KEY = ENV.VITE_ELEVENLABS_API_KEY || '';
const PROXY_URL = ENV.VITE_ELEVENLABS_PROXY_URL || '';

export let audioMuted = false;
let currentAudioElement = null;
let currentQueue = 0;
let dynamicDisabled = false;

const TEXT_INDEX = new Map(Object.values(AUDIO_MAP).map(entry => [entry.text, entry]));
const fileProbeCache = new Map();
const dynamicCache = new Map();

// Kept as no-ops so UI interactions produce no non-Alice audio
export function playClickSound() {}
export function playCorrectChime() {}

export function setMuted(m) {
  audioMuted = m;
  if (m) stopNarration();
}

export function isAudioMuted() {
  return audioMuted;
}

function probeFile(file) {
  if (!fileProbeCache.has(file)) {
    fileProbeCache.set(
      file,
      fetch(file, { method: 'HEAD' })
        .then(res => res.ok && /audio|octet-stream|mpeg/i.test(res.headers.get('content-type') || ''))
        .catch(() => false)
    );
  }
  return fileProbeCache.get(file);
}

async function requestElevenLabs(text, style) {
  if (dynamicDisabled || (!API_KEY && !PROXY_URL)) return null;
  const settings = STYLE_SETTINGS[style] || STYLE_SETTINGS.statement;
  const { stability, similarity_boost, style: styleAmt, use_speaker_boost } = settings;
  const body = JSON.stringify({
    text,
    model_id: MODEL_ID,
    voice_settings: { stability, similarity_boost, style: styleAmt, use_speaker_boost }
  });
  try {
    const res = PROXY_URL
      ? await fetch(PROXY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
      : await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'xi-api-key': API_KEY },
          body
        });
    if (!res.ok) {
      if (res.status === 401 || res.status === 402 || res.status === 403 || res.status === 429) dynamicDisabled = true;
      return null;
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  } catch (e) {
    return null;
  }
}

export async function getAudioUrl(text, style = 'statement', file) {
  const entry = TEXT_INDEX.get(text);
  const staticFile = file || (entry && entry.file);
  if (staticFile && (await probeFile(staticFile))) return staticFile;

  if (!dynamicCache.has(text)) {
    dynamicCache.set(text, requestElevenLabs(text, (entry && entry.style) || style));
  }
  const url = await dynamicCache.get(text);
  if (!url) dynamicCache.delete(text);
  return url;
}

export function speakSegment(seg, token = currentQueue) {
  return new Promise(async (resolve) => {
    if (audioMuted || !seg || !seg.text) return resolve();

    let url = null;
    try {
      url = await getAudioUrl(seg.text, seg.style, seg.file);
    } catch (e) {
      url = null;
    }

    if (token !== currentQueue || audioMuted || !url) return resolve();

    try {
      if (currentAudioElement) {
        currentAudioElement.pause();
        currentAudioElement.onended = null;
        currentAudioElement.onerror = null;
        currentAudioElement = null;
      }
      const audio = new Audio(url);
      currentAudioElement = audio;
      audio.onended = resolve;
      audio.onerror = resolve;
      audio.play().catch(resolve);
    } catch (e) {
      resolve();
    }
  });
}

export async function narrate(segments, autoplay = true) {
  if (!autoplay || audioMuted) return;
  stopNarration();
  const myQueue = ++currentQueue;
  const rawList = Array.isArray(segments) ? segments : [segments];
  const segList = rawList
    .filter(Boolean)
    .map(item => (typeof item === 'string' ? { text: item, style: 'statement' } : item));

  for (let i = 0; i < segList.length; i++) {
    if (myQueue !== currentQueue || audioMuted) return;
    const next = segList[i + 1];
    if (next && next.text) getAudioUrl(next.text, next.style, next.file).catch(() => {});
    await speakSegment(segList[i], myQueue);
  }
}

export function stopNarration() {
  currentQueue++;
  if (currentAudioElement) {
    currentAudioElement.pause();
    currentAudioElement.onended = null;
    currentAudioElement.onerror = null;
    currentAudioElement = null;
  }
}

export const say = text => ({ text, style: 'statement' });
export const ask = text => ({ text, style: 'question' });
export const cheer = text => ({ text, style: 'celebration' });
export const emphasize = text => ({ text, style: 'emphasis' });
export const think = text => ({ text, style: 'thinking' });
export const celebrate = text => ({ text, style: 'celebration' });
export const instruct = text => ({ text, style: 'encouragement' });
