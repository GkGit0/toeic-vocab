/**
 * Application entry point: loads data/vocab.json, coordinates Home Dashboard,
 * Vocab List, Quiz Engine, and Audio/Backup Settings.
 */

import { clozeOf } from './cloze.js';
import { createQuizEngine, MODE_LABEL } from './quiz.js';
import { ensureVoicesReady, getEnglishVoices, setMixWithMusic, speakText } from './speech.js';
import { createStore } from './store.js';
import { createVocabList } from './vocab-list.js';
import { createGrammar } from './grammar.js';
import { createReading } from './reading.js';
import { passGate } from './gate.js';

const $ = (id) => document.getElementById(id);

let toastTimer = null;
function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

function bindSegmented(containerId, getter, setter) {
  const seg = $(containerId);
  const paint = () => {
    const val = getter();
    seg.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('on', b.dataset.v === val);
    });
  };
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    setter(b.dataset.v);
    paint();
  });
  paint();
}

async function boot() {
  await passGate();
  const res = await fetch('./data/vocab.json');
  if (!res.ok) throw new Error(`Failed to load vocab.json (${res.status})`);
  const payload = await res.json();
  const words = payload.words || [];
  const store = createStore();

  let vocabList = null;
  let quizEngine = null;
  let grammar = null;
  let reading = null;

  const showView = (name) => {
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === name));
    $('tabbar').classList.toggle('hidden', ['quiz', 'result', 'gquiz', 'gresult', 'gnote', 'rquiz'].includes(name));
    document
      .querySelectorAll('#tabbar button')
      .forEach((b) => b.classList.toggle('active', b.dataset.view === name));
    if (name === 'home') renderHome();
    if (name === 'list') vocabList?.render();
    if (name === 'grammar') grammar?.render();
    if (name === 'reading') reading?.render();
  };

  const getFilteredPool = () => {
    const s = store.settings;
    return words.filter((w) => {
      if (store.isKnown(w.id)) return false;

      if (s.scope === 'idiom') {
        if (!w.idiom) return false;
      } else if (s.scope !== 'all') {
        if (w.idiom || String(w.target_score) !== s.scope) return false;
      } else {
        // 'all' defaults to curated single words for clean score drilling
        if (w.idiom) return false;
      }

      if (s.target === 'due' && !store.isDue(w.id)) return false;
      if (s.target === 'freq' && !(w.tsl_rank > 0)) return false;
      if (s.target === 'new' && store.getStat(w.id)) return false;
      if (s.target === 'weak' && !store.isWeak(w.id)) return false;

      if (s.mode === 'cloze' && !clozeOf(w)) return false;
      return true;
    });
  };

  const paintScopeSelectors = () => {
    const scope = store.settings.scope;
    $('scoreGrid')
      .querySelectorAll('.score-card')
      .forEach((card) => card.classList.toggle('on', card.dataset.score === scope));
    $('scopePills')
      .querySelectorAll('button')
      .forEach((btn) => btn.classList.toggle('on', btn.dataset.v === scope));
  };

  const renderHome = () => {
    const singleWords = words.filter((w) => !w.idiom);
    const idioms = words.filter((w) => w.idiom);

    const mastered = singleWords.filter((w) => store.isMastered(w.id) || store.isKnown(w.id)).length;
    const dueCount = words.filter((w) => store.isDue(w.id)).length;
    const weakCount = words.filter((w) => store.isWeak(w.id)).length;
    const knownCount = words.filter((w) => store.isKnown(w.id)).length;

    $('statTotal').textContent = `厳選単語 ${singleWords.length.toLocaleString()}語 ＋ 厳選熟語 ${idioms.length}語`;
    $('statMastered').textContent = mastered;
    $('statDue').textContent = dueCount;
    $('statWeak').textContent = weakCount;

    const today = store.getTodaySummary();
    $('todayCount').textContent = today.n;
    $('todayRate').textContent = today.n
      ? `今日の正答率 ${Math.round((today.ok / today.n) * 100)}%`
      : '今日の正答率 —';
    $('streakDays').textContent = `${store.streakDays()}日`;

    const pct = singleWords.length ? (mastered / singleWords.length) * 100 : 0;
    $('masteredPct').textContent = `${pct.toFixed(1)}%`;
    $('masteredBar').style.width = `${pct}%`;
    $('knownNote').textContent = knownCount ? `（除外 ${knownCount}語）` : '';

    // Per-score cards
    for (const score of [600, 730, 860, 990]) {
      const sub = singleWords.filter((w) => w.target_score === score);
      const done = sub.filter((w) => store.isMastered(w.id) || store.isKnown(w.id)).length;
      const p = sub.length ? Math.round((done / sub.length) * 100) : 0;
      $(`cnt${score}`).textContent = `${done} / ${sub.length}語`;
      $(`pct${score}`).textContent = `${p}%`;
      $(`bar${score}`).style.width = `${p}%`;
    }

    paintScopeSelectors();

    const resume = store.loadResume();
    $('resumeBtn').hidden = !resume;
    if (resume) {
      $('resumeInfo').textContent = `${MODE_LABEL[resume.mode] || ''} ${resume.index + 1}/${resume.ids.length}問`;
    }

    const n = getFilteredPool().length;
    const count = Number(store.settings.count);
    const emptyMsg = {
      due: '今日復習すべき単語はありません',
      freq: '該当するTSL頻出語がありません',
      new: '未学習の単語はありません',
      weak: '苦手な単語はありません',
    };
    const scopeText =
      store.settings.scope === 'all'
        ? '全スコア単語'
        : store.settings.scope === 'idiom'
          ? '厳選熟語'
          : `${store.settings.scope}点レベル`;

    $('poolInfo').textContent = n
      ? `${scopeText}（対象 ${n}語 → ${count && count < n ? count : n}問）`
      : emptyMsg[store.settings.target] || '対象の単語がありません';
    $('startBtn').disabled = n === 0;
  };

  vocabList = createVocabList({ words, store, onToast: showToast });
  quizEngine = createQuizEngine({
    words,
    store,
    showView,
    onToast: showToast,
    renderWrongItem: vocabList.renderItem,
  });

  grammar = createGrammar({ store, showView, onToast: showToast });
  reading = createReading({ showView, onToast: showToast, openNote: (key, from) => grammar.openNote(key, from) });

  // Tab navigation
  document.querySelectorAll('#tabbar button').forEach((b) => {
    b.addEventListener('click', () => showView(b.dataset.view));
  });

  // Scope selection (score cards + pills)
  $('scoreGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.score-card');
    if (!card) return;
    store.settings.scope = card.dataset.score;
    store.saveSettings();
    renderHome();
  });
  $('scopePills').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    store.settings.scope = b.dataset.v;
    store.saveSettings();
    renderHome();
  });

  bindSegmented('modeSeg', () => store.settings.mode, (v) => {
    store.settings.mode = v;
    store.saveSettings();
    renderHome();
  });
  bindSegmented('targetSeg', () => store.settings.target, (v) => {
    store.settings.target = v;
    store.saveSettings();
    renderHome();
  });
  bindSegmented('countSeg', () => store.settings.count, (v) => {
    store.settings.count = v;
    store.saveSettings();
    renderHome();
  });

  $('startBtn').addEventListener('click', () => quizEngine.start(getFilteredPool()));
  $('resumeBtn').addEventListener('click', () => {
    if (!quizEngine.resume()) renderHome();
  });

  // Settings Modal
  const openModal = () => {
    $('settingsModal').hidden = false;
  };
  const closeModal = () => {
    $('settingsModal').hidden = true;
  };
  $('openSettingsBtn').addEventListener('click', openModal);
  $('closeSettingsBtn').addEventListener('click', closeModal);
  $('closeSettingsBackdrop').addEventListener('click', closeModal);

  bindSegmented('accentSeg', () => store.settings.accent, (v) => {
    store.settings.accent = v;
    store.saveSettings();
  });
  bindSegmented('rateSeg', () => String(store.settings.rate), (v) => {
    store.settings.rate = v;
    store.saveSettings();
  });

  for (const k of ['nativeAudio', 'autoSpeak', 'weakFirst', 'mixWithMusic']) {
    $(k).checked = Boolean(store.settings[k]);
    $(k).addEventListener('change', (e) => {
      store.settings[k] = e.target.checked;
      store.saveSettings();
      if (k === 'mixWithMusic') setMixWithMusic(e.target.checked);
    });
  }
  setMixWithMusic(store.settings.mixWithMusic !== false);

  const populateVoiceSelect = () => {
    const sel = $('voiceSel');
    const voices = getEnglishVoices();
    const cur = store.settings.voiceURI || 'auto';
    sel.innerHTML = '<option value="auto">自動選択（最も自然な英語）</option>';
    for (const v of voices) {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      sel.appendChild(opt);
    }
    sel.value = voices.some((v) => v.voiceURI === cur) ? cur : 'auto';
    if (!voices.length) {
      const opt = document.createElement('option');
      opt.value = 'auto';
      opt.textContent = '自動選択（英語音声未検出・肉声優先）';
      sel.innerHTML = '';
      sel.appendChild(opt);
    }
  };

  ensureVoicesReady().then(populateVoiceSelect);
  if ('speechSynthesis' in window) {
    window.speechSynthesis.addEventListener('voiceschanged', populateVoiceSelect);
  }
  $('voiceSel').addEventListener('change', (e) => {
    store.settings.voiceURI = e.target.value;
    store.saveSettings();
  });
  $('testSpeakBtn').addEventListener('click', () => {
    const sample = store.settings.nativeAudio
      ? 'reschedule'
      : 'The meeting has been rescheduled to Friday afternoon.';
    speakText(sample, {
      accent: store.settings.accent,
      rate: store.settings.rate,
      nativeAudio: store.settings.nativeAudio,
      voiceURI: store.settings.voiceURI,
    });
    const voices = getEnglishVoices();
    if (!voices.length && !store.settings.nativeAudio) {
      showToast('端末の英語TTSが見つかりません（オンライン肉声をONにしてください）');
    } else {
      showToast(
        store.settings.nativeAudio
          ? 'ネイティブ音声でテスト再生しています（reschedule）'
          : '英語TTS音声でテスト再生しています',
      );
    }
  });

  $('exportBtn').addEventListener('click', async () => {
    const code = store.exportCode();
    try {
      await navigator.clipboard.writeText(code);
      showToast('学習記録をコピーしました');
    } catch {
      prompt('このコードをコピーして別端末で読み込んでください', code);
    }
  });

  $('importBtn').addEventListener('click', () => {
    const code = (prompt('コピーした学習記録（TOEIC2 / TOEIC1）を貼り付けてください') || '').trim();
    if (!code) return;
    try {
      store.importCode(code);
      renderHome();
      grammar.render();
      showToast('学習記録を読み込みました');
    } catch {
      alert('コードの形式が正しくありません。');
    }
  });

  $('resetBtn').addEventListener('click', () => {
    if (!confirm('学習記録をすべてリセットしますか？（元に戻せません）')) return;
    store.resetAll();
    renderHome();
    grammar.render();
    closeModal();
    showToast('学習記録をリセットしました');
  });

  // Register Service Worker only on HTTPS (e.g. GitHub Pages) to keep local preview cache-free
  if (
    'serviceWorker' in navigator &&
    location.protocol === 'https:'
  ) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  showView('home');
}

boot().catch((err) => {
  console.error(err);
  const el = $('statTotal');
  if (el) el.textContent = 'データを読み込めませんでした。少し待ってからアプリを開き直してください';
});
