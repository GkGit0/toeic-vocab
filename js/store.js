/**
 * Persistence layer with lightweight Leitner SRS (5 boxes: 1d, 3d, 7d, 14d, 30d),
 * backward-compatible v1 migration, and TOEIC1 / TOEIC2 transfer import/export.
 */

const STATS_KEY = 'toeic-vocab-stats-v2';
const LEGACY_STATS_KEY = 'toeic-vocab-stats-v1';
const SETTINGS_KEY = 'toeic-vocab-settings-v2';
const DAILY_KEY = 'toeic-vocab-daily-v1';
const KNOWN_KEY = 'toeic-vocab-known-v1';
const RESUME_KEY = 'toeic-vocab-resume-v2';
const GRAMMAR_STATS_KEY = 'toeic-grammar-stats-v1';
const GRAMMAR_RESUME_KEY = 'toeic-grammar-resume-v1';

const BOX_DAYS = [0, 1, 3, 7, 14, 30];
const DAY_MS = 86_400_000;

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function dayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function migrateLegacyStats(v1) {
  const migrated = {};
  for (const [id, s] of Object.entries(v1 || {})) {
    if (!s || typeof s !== 'object') continue;
    const streak = Number(s.streak) || 0;
    const box = streak >= 2 ? 2 : streak === 1 ? 1 : 0;
    const last = Number(s.last) || Date.now();
    const dueAt = box > 0 ? last + BOX_DAYS[box] * DAY_MS : last;
    migrated[id] = {
      ok: Number(s.ok) || 0,
      ng: Number(s.ng) || 0,
      streak,
      box,
      last,
      dueAt,
    };
  }
  return migrated;
}

export function createStore() {
  let stats = loadJSON(STATS_KEY, null);
  if (!stats) {
    const legacy = loadJSON(LEGACY_STATS_KEY, null);
    stats = legacy ? migrateLegacyStats(legacy) : {};
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  }

  let daily = loadJSON(DAILY_KEY, {});
  let known = loadJSON(KNOWN_KEY, {});

  const settings = Object.assign(
    {
      scope: 'all', // 'all' | '600' | '730' | '860' | '990' | 'idiom'
      mode: 'en2ja', // 'en2ja' | 'ja2en' | 'listen' | 'cloze' | 'flash' | 'spell'
      target: 'all', // 'all' | 'due' | 'freq' | 'new' | 'weak'
      count: '20',
      accent: 'US', // 'US' | 'UK' | 'AU' | 'random'
      rate: '1.0',
      nativeAudio: true,
      voiceURI: 'auto',
      autoSpeak: true,
      weakFirst: true,
      mixWithMusic: true, // 音楽を止めずに発音を再生（iPhone）
    },
    loadJSON(SETTINGS_KEY, {}),
  );

  const saveStats = () => localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  const saveDaily = () => localStorage.setItem(DAILY_KEY, JSON.stringify(daily));
  const saveKnown = () => localStorage.setItem(KNOWN_KEY, JSON.stringify(known));
  const saveSettings = () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

  const isKnown = (id) => Boolean(known[id]);
  const toggleKnown = (id) => {
    if (known[id]) delete known[id];
    else known[id] = Date.now();
    saveKnown();
    return Boolean(known[id]);
  };

  const getStat = (id) => stats[id] || null;
  const isWeak = (id) => {
    const s = stats[id];
    return Boolean(s && s.ng > 0 && (s.box ?? 0) < 2);
  };
  // 習得＝Box 2 以上（日をまたいだ正解が2回以上必要）。同日の連続正解だけでは習得にしない
  const isMastered = (id) => {
    const s = stats[id];
    return Boolean(s && (s.box ?? 0) >= 2);
  };
  // 復習期日は「日」単位で判定（昨日21時に解いた語は今日の朝でも期日扱い）
  const endOfDay = (t) => {
    const d = new Date(t);
    d.setHours(24, 0, 0, 0);
    return d.getTime();
  };
  const isDueAt = (s, now) => (s.dueAt ?? 0) < endOfDay(now);
  const isDue = (id, now = Date.now()) => {
    if (known[id]) return false;
    const s = stats[id];
    return Boolean(s && isDueAt(s, now));
  };

  const formatDueLabel = (id) => {
    if (known[id]) return '除外済み';
    const s = stats[id];
    if (!s) return '未学習';
    const now = Date.now();
    if (isDueAt(s, now)) return '次回復習：今日';
    const diffDays = Math.round((endOfDay(s.dueAt) - endOfDay(now)) / DAY_MS);
    return `次回復習：${diffDays}日後 (Box ${s.box})`;
  };

  const recordAnswer = (id, ok) => {
    const now = Date.now();
    const today = dayKey(new Date(now));
    const prev = stats[id] ? { ...stats[id] } : null;
    const cur = stats[id]
      ? { ...stats[id] }
      : { ok: 0, ng: 0, streak: 0, box: 0, last: now, dueAt: now };

    if (ok) {
      cur.ok++;
      cur.streak++;
      // Box を進めるのは初回 or 復習期日が来ているときだけ。
      // 期日前の正解（同じ日に何度も解く等）は記録のみで間隔を伸ばさない。
      if (!prev || isDueAt(prev, now)) {
        cur.box = Math.min(5, (cur.box ?? 0) + 1);
        cur.dueAt = now + BOX_DAYS[cur.box] * DAY_MS;
      }
    } else {
      cur.ng++;
      cur.streak = 0;
      cur.box = 0;
      cur.dueAt = now;
    }
    cur.last = now;
    stats[id] = cur;
    saveStats();

    const d = daily[today] || { n: 0, ok: 0 };
    d.n++;
    if (ok) d.ok++;
    daily[today] = d;
    saveDaily();

    return { id, ok, prev, day: today };
  };

  const unrecordAnswer = (undo) => {
    if (!undo) return;
    if (undo.prev) stats[undo.id] = undo.prev;
    else delete stats[undo.id];
    saveStats();

    const d = daily[undo.day];
    if (d) {
      d.n = Math.max(0, d.n - 1);
      if (undo.ok) d.ok = Math.max(0, d.ok - 1);
      if (!d.n) delete daily[undo.day];
      saveDaily();
    }
  };

  const streakDays = () => {
    const d = new Date();
    if (!daily[dayKey(d)]) d.setDate(d.getDate() - 1);
    let n = 0;
    while (daily[dayKey(d)]) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  };

  const getTodaySummary = () => daily[dayKey()] || { n: 0, ok: 0 };

  const saveResume = (payload) => {
    localStorage.setItem(RESUME_KEY, JSON.stringify(payload));
  };
  const loadResume = () => {
    const r = loadJSON(RESUME_KEY, null);
    if (!r || !Array.isArray(r.ids) || r.index >= r.ids.length) return null;
    return r;
  };
  const clearResume = () => localStorage.removeItem(RESUME_KEY);

  const exportCode = () => {
    const grammar = loadJSON(GRAMMAR_STATS_KEY, {});
    const json = JSON.stringify({ v: 2, stats, daily, known, grammar });
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return 'TOEIC2:' + btoa(bin);
  };

  const importCode = (raw) => {
    const code = (raw || '').trim();
    if (!code) throw new Error('empty');

    let data;
    if (code.startsWith('TOEIC2:')) {
      const bin = atob(code.slice(7));
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      data = JSON.parse(new TextDecoder().decode(bytes));
    } else {
      const cleaned = code.replace(/^TOEIC1:/, '');
      data = JSON.parse(decodeURIComponent(escape(atob(cleaned))));
      if (data?.stats) data.stats = migrateLegacyStats(data.stats);
    }

    if (!data || typeof data.stats !== 'object') throw new Error('invalid');

    for (const [id, s] of Object.entries(data.stats)) {
      const cur = stats[id];
      if (!cur || (s.ok + s.ng) > (cur.ok + cur.ng)) {
        stats[id] = s;
      }
    }
    for (const [d, v] of Object.entries(data.daily || {})) {
      if (!daily[d] || v.n > daily[d].n) daily[d] = v;
    }
    for (const [id, t] of Object.entries(data.known || {})) {
      if (!known[id]) known[id] = t;
    }

    if (data.grammar && typeof data.grammar === 'object') {
      const g = loadJSON(GRAMMAR_STATS_KEY, {});
      for (const [id, s] of Object.entries(data.grammar)) {
        const cur = g[id];
        if (!cur || (s.ok + s.ng) > (cur.ok + cur.ng)) g[id] = s;
      }
      localStorage.setItem(GRAMMAR_STATS_KEY, JSON.stringify(g));
    }

    saveStats();
    saveDaily();
    saveKnown();
  };

  const resetAll = () => {
    stats = {};
    daily = {};
    known = {};
    saveStats();
    saveDaily();
    saveKnown();
    clearResume();
    localStorage.removeItem(GRAMMAR_STATS_KEY);
    localStorage.removeItem(GRAMMAR_RESUME_KEY);
  };

  return {
    settings,
    saveSettings,
    isKnown,
    toggleKnown,
    getStat,
    isWeak,
    isMastered,
    isDue,
    formatDueLabel,
    recordAnswer,
    unrecordAnswer,
    streakDays,
    getTodaySummary,
    saveResume,
    loadResume,
    clearResume,
    exportCode,
    importCode,
    resetAll,
  };
}
