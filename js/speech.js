/**
 * Hybrid Fluent Native English Audio Engine:
 *   Layer 1: Real native human MP3 audio via dictvoice for words & idioms (US / UK)
 *   Layer 2: Strict English-only Web Speech API for sentences & offline fallback (never Katakana)
 */

const ACCENT_LANGS = {
  US: 'en-US',
  UK: 'en-GB',
  AU: 'en-AU',
};

const JAPANESE_VOICE_RE = /Haruka|Ayumi|Ichiro|Sayaka|Kyoko|Otoya|Hattori|O-ren|Japan|日本語/i;
const NEURAL_VOICE_RE = /Online\s*\(Natural\)|Natural|Neural|Google\s+(US|UK|Australian)|Premium|Enhanced|Siri/i;
const FLUENT_OS_RE = /Aria|Jenny|Guy|Sonia|Ryan|Libby|Natasha|William|Samantha|Ava|Daniel|Karen|Zira|David|Mark/i;

let currentAudio = null;
let playToken = 0;

function normLang(lang) {
  return String(lang || '').replace(/_/g, '-').toLowerCase();
}

export function getEnglishVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const all = window.speechSynthesis.getVoices() || [];
  return all.filter((v) => {
    const lang = normLang(v.lang);
    return lang.startsWith('en') && !JAPANESE_VOICE_RE.test(v.name);
  });
}

function scoreVoice(v, targetLang) {
  const lang = normLang(v.lang);
  const target = normLang(targetLang);
  let score = 0;

  if (NEURAL_VOICE_RE.test(v.name)) score += 100;
  if (lang === target) score += 50;
  else if (lang.startsWith(target.slice(0, 2))) score += 10;

  if (FLUENT_OS_RE.test(v.name)) score += 25;
  if (v.localService === false) score += 15;
  return score;
}

export function pickBestEnglishVoice(targetLang = 'en-US', voiceURI = 'auto') {
  const englishVoices = getEnglishVoices();
  if (!englishVoices.length) return null;

  if (voiceURI && voiceURI !== 'auto') {
    const exact = englishVoices.find((v) => v.voiceURI === voiceURI);
    if (exact) return exact;
  }

  const ranked = englishVoices
    .slice()
    .sort((a, b) => scoreVoice(b, targetLang) - scoreVoice(a, targetLang));
  return ranked[0] || null;
}

export function ensureVoicesReady(timeoutMs = 700) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }
  const existing = window.speechSynthesis.getVoices() || [];
  if (existing.length > 0) return Promise.resolve(getEnglishVoices());

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', onChanged);
      clearInterval(pollTimer);
      clearTimeout(timer);
      resolve(getEnglishVoices());
    };
    const onChanged = () => {
      if ((window.speechSynthesis.getVoices() || []).length > 0) finish();
    };
    window.speechSynthesis.addEventListener('voiceschanged', onChanged);
    const pollTimer = setInterval(onChanged, 80);
    const timer = setTimeout(finish, timeoutMs);
  });
}

function resolveTargetLang(accent) {
  if (accent === 'random') {
    const pool = ['en-US', 'en-GB', 'en-AU'];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  return ACCENT_LANGS[accent] || 'en-US';
}

function isWordOrIdiom(text) {
  const clean = String(text || '').trim();
  if (!clean || clean.length > 40 || /[.?!]/.test(clean)) return false;
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  return wordCount >= 1 && wordCount <= 4;
}

function buildNativeAudioUrl(text, accent) {
  let type = 2; // 2 = US, 1 = UK
  if (accent === 'UK' || accent === 'AU') type = 1;
  else if (accent === 'random') type = Math.random() < 0.5 ? 1 : 2;
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(text)}&type=${type}`;
}

export function prefetchWordAudio() {
  // Direct MP3 streaming requires no separate metadata prefetch
}

function playAudioUrl(url, rate, token) {
  return new Promise((resolve) => {
    if (token !== playToken) {
      resolve(false);
      return;
    }
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.6, Math.min(1.5, Number(rate) || 1.0));
    currentAudio = audio;

    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      if (currentAudio === audio) currentAudio = null;
      resolve(ok);
    };

    audio.addEventListener('ended', () => finish(true), { once: true });
    audio.addEventListener('error', () => finish(false), { once: true });
    audio.play().catch(() => finish(false));
  });
}

async function speakWithWebSpeech(text, { accent = 'US', rate = 1.0, voiceURI = 'auto' }, token) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  await ensureVoicesReady();
  if (token !== playToken) return;

  const targetLang = resolveTargetLang(accent);
  const voice = pickBestEnglishVoice(targetLang, voiceURI);

  // Never fall back to Japanese Katakana or non-English voices
  if (!voice) return;

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.voice = voice;
  // Match utter.lang to the chosen English voice's exact locale so Windows SAPI never falls back to ja-JP
  utter.lang = voice.lang || 'en-US';
  utter.rate = Math.max(0.6, Math.min(1.5, Number(rate) || 1.0));
  window.speechSynthesis.speak(utter);
}

export function stopSpeaking() {
  playToken++;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * iPhone / iPad（Safari 16.4+）で、他アプリの音楽を止めずに発音を流すかどうか。
 *  mix=true  → 'ambient'：音楽と重ねて再生（※マナーモード中は発音も鳴らない）
 *  mix=false → 'auto'   ：従来どおり（発音が鳴ると音楽が止まる）
 * Audio Session API がないブラウザでは何もしない。
 */
export function setMixWithMusic(mix) {
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      navigator.audioSession.type = mix ? 'ambient' : 'auto';
    }
  } catch {
    /* 未対応 */
  }
}

export async function speakText(
  text,
  { accent = 'US', rate = 1.0, nativeAudio = true, voiceURI = 'auto' } = {},
) {
  if (!text || typeof window === 'undefined') return;
  stopSpeaking();
  const token = playToken;

  const clean = String(text).trim();
  const online = typeof navigator === 'undefined' || navigator.onLine !== false;

  if (nativeAudio && online && isWordOrIdiom(clean)) {
    const url = buildNativeAudioUrl(clean, accent);
    const ok = await playAudioUrl(url, rate, token);
    if (ok || token !== playToken) return;
  }

  await speakWithWebSpeech(clean, { accent, rate, voiceURI }, token);
}
