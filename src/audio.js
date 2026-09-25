/* =========================================================================
   AUDIO ENGINE (ElevenLabs "Alice" pipeline architecture)
   Voice: Alice (Clear, Engaging Educator) — Voice ID: Xb7hH8MSUJpSbSDYk0k2
   Model: eleven_multilingual_v2

   Playback order for every line of narration:
     1. Pre-generated static asset   (public/assets/audio/<key>.mp3)   ← zero latency
     2. Dynamic ElevenLabs request   (only if a key/proxy is configured)
     3. Browser speechSynthesis      (last-resort fallback)
   ========================================================================= */
import { AUDIO_MAP } from './audioMap.js';

export const VOICE_ID = "Xb7hH8MSUJpSbSDYk0k2";
export const MODEL_ID = "eleven_multilingual_v2";

/* Per-style ElevenLabs voice settings (rate/pitch are only for the browser fallback) */
export const STYLE_SETTINGS = {
  celebration: {
    stability: 0.12,
    similarity_boost: 0.45,
    style: 0.75,
    use_speaker_boost: true,
    rate: 1.06,
    pitch: 1.2
  },
  encouragement: {
    stability: 0.16,
    similarity_boost: 0.50,
    style: 0.65,
    use_speaker_boost: true,
    rate: 1.0,
    pitch: 1.1
  },
  question: {
    stability: 0.20,
    similarity_boost: 0.55,
    style: 0.55,
    use_speaker_boost: true,
    rate: 0.98,
    pitch: 1.08
  },
  emphasis: {
    stability: 0.16,
    similarity_boost: 0.50,
    style: 0.60,
    use_speaker_boost: true,
    rate: 0.95,
    pitch: 1.05
  },
  thinking: {
    stability: 0.24,
    similarity_boost: 0.60,
    style: 0.35,
    use_speaker_boost: true,
    rate: 0.90,
    pitch: 0.95
  },
  statement: {
    stability: 0.20,
    similarity_boost: 0.55,
    style: 0.50,
    use_speaker_boost: true,
    rate: 1.0,
    pitch: 1.0
  }
};

/* ------------------------------ configuration ----------------------------- */
const ENV = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
const API_KEY = ENV.VITE_ELEVENLABS_API_KEY || '';
const PROXY_URL = ENV.VITE_ELEVENLABS_PROXY_URL || ''; // optional: your own /api/elevenlabs proxy

export let audioMuted = false;
let ttsVoice = null;
let currentAudioElement = null;
let currentQueue = 0;
let dynamicDisabled = false;

/* exact-text index → lets any string in AUDIO_MAP resolve to its static file */
const TEXT_INDEX = new Map(Object.values(AUDIO_MAP).map(entry => [entry.text, entry]));

/* ------------------------------ browser TTS ------------------------------- */
function pickVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find(v => /female|alice|zira|samantha|victoria|google us english/i.test(v.name)) ||
    voices.find(v => v.lang && v.lang.startsWith('en')) ||
    voices[0]
  );
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    ttsVoice = pickVoice();
  };
  ttsVoice = pickVoice();
}

export function setMuted(m) {
  audioMuted = m;
  if (m) stopNarration();
}

function fallbackSpeech(seg) {
  return new Promise((resolve) => {
    if (audioMuted || typeof window === 'undefined' || !('speechSynthesis' in window) || !seg.text) {
      return resolve();
    }
    const cfg = STYLE_SETTINGS[seg.style] || STYLE_SETTINGS.statement;
    const utter = new SpeechSynthesisUtterance(seg.text);
    if (ttsVoice) utter.voice = ttsVoice;
    utter.rate = cfg.rate;
    utter.pitch = cfg.pitch;
    utter.volume = 1;
    utter.onend = resolve;
    utter.onerror = resolve;
    window.speechSynthesis.speak(utter);
  });
}

/* ---------------------- static asset + dynamic ElevenLabs ------------------ */
const fileProbeCache = new Map();   // file → Promise<boolean>
const dynamicCache = new Map();     // text  → Promise<string|null>  (blob URL)

// A dev server answers a missing mp3 with index.html (HTTP 200) — so check the content-type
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
      // auth / quota problems will not fix themselves this session — stop hammering the API
      if (res.status === 401 || res.status === 402 || res.status === 403 || res.status === 429) dynamicDisabled = true;
      return null;
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  } catch (e) {
    return null;
  }
}

/**
 * Resolve the best playable URL for a line of narration.
 *  1) static mp3 from audioMap  2) dynamic ElevenLabs request  3) null → browser TTS
 */
export async function getAudioUrl(text, style = 'statement', file) {
  const entry = TEXT_INDEX.get(text);
  const staticFile = file || (entry && entry.file);
  if (staticFile && (await probeFile(staticFile))) return staticFile;

  if (!dynamicCache.has(text)) {
    dynamicCache.set(text, requestElevenLabs(text, (entry && entry.style) || style));
  }
  const url = await dynamicCache.get(text);
  if (!url) dynamicCache.delete(text); // allow a retry later
  return url;
}

/* ------------------------------- playback --------------------------------- */
export function speakSegment(seg, token = currentQueue) {
  return new Promise(async (resolve) => {
    if (audioMuted || !seg || !seg.text) return resolve();

    let url = null;
    try {
      url = await getAudioUrl(seg.text, seg.style, seg.file);
    } catch (e) {
      url = null;
    }
    // Narration was stopped / replaced while we were loading
    if (token !== currentQueue || audioMuted) return resolve();

    if (!url) {
      fallbackSpeech(seg).then(resolve);
      return;
    }

    try {
      if (currentAudioElement) {
        currentAudioElement.pause();
        currentAudioElement = null;
      }
      const audio = new Audio(url);
      currentAudioElement = audio;
      audio.onended = resolve;
      audio.onerror = () => {
        fallbackSpeech(seg).then(resolve);
      };
      audio.play().catch(() => {
        // Autoplay blocked or decode error → browser voice
        fallbackSpeech(seg).then(resolve);
      });
    } catch (e) {
      fallbackSpeech(seg).then(resolve);
    }
  });
}

export async function narrate(segments, autoplay = true) {
  if (!autoplay || audioMuted) return;
  stopNarration();
  const myQueue = ++currentQueue;
  const segList = (Array.isArray(segments) ? segments : [segments]).filter(Boolean);
  for (let i = 0; i < segList.length; i++) {
    if (myQueue !== currentQueue || audioMuted) return;
    // Eager preload: warm up segment i+1 while segment i is playing
    const next = segList[i + 1];
    if (next && next.text) getAudioUrl(next.text, next.style, next.file).catch(() => {});
    await speakSegment(segList[i], myQueue);
  }
}

export function stopNarration() {
  currentQueue++;
  if (currentAudioElement) {
    currentAudioElement.pause();
    currentAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/* ------------------------------ segment helpers --------------------------- */
export const say = text => ({ text, style: 'statement' });
export const ask = text => ({ text, style: 'question' });
export const cheer = text => ({ text, style: 'celebration' });
export const emphasize = text => ({ text, style: 'emphasis' });
export const think = text => ({ text, style: 'thinking' });
export const celebrate = text => ({ text, style: 'celebration' });
export const instruct = text => ({ text, style: 'encouragement' });
