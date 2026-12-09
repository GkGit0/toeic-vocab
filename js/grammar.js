/**
 * Grammar Drill (Part 5 形式の文法問題): 単元・セット別の4択演習、解説・和訳表示、
 * 回答履歴（間違えた問題の再演習）、中断再開、キーボード操作。
 * データ: data/grammar.json（初回にタブを開いたときだけ読み込む）
 */

import { speakText, stopSpeaking } from './speech.js';
import { NOTES } from './notes-data.js';

export const GRAMMAR_STATS_KEY = 'toeic-grammar-stats-v1';
const SETTINGS_KEY = 'toeic-grammar-settings-v1';
const RESUME_KEY = 'toeic-grammar-resume-v1';
const BLANK = '-------';
const LETTERS = ['A', 'B', 'C', 'D'];

// 目次（分野）：単元を問題の種類ごとにまとめる
const CATEGORIES = [
  { key: 'pos', title: '品詞問題', units: ['単元1', '単元2', '単元3', '単元4'] },
  { key: 'verb', title: '動詞問題', units: ['単元5', '単元6'] },
  { key: 'prepconj', title: '前置詞 or 接続詞問題', units: ['単元7', '単元8'] },
  { key: 'pron', title: '代名詞問題', units: ['単元9', '単元10'] },
  { key: 'prep', title: '前置詞問題', units: ['単元11', '単元12'] },
  { key: 'rel', title: '関係詞問題', units: ['単元13', '単元14'] },
  { key: 'pair', title: 'ペア表現・語法・数・比較問題', units: ['単元15', '単元16'] },
  { key: 'set', title: '文法問題（実戦セット）', group: 'set' },
];
const CAT_PREFIX = 'cat:';

const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]),
  );

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// まとめの色付け: [n:名詞] などを <mark> に、___ を空所に
const fmt = (s) =>
  esc(s)
    .replace(/\[([nadvcprk]):([^\]]+)\]/g, (_, k, t) => `<mark class="hl-${k}">${t}</mark>`)
    .replace(/___/g, '<span class="n-blank"></span>');

const LEGEND = { n: '名詞', a: '形容詞', d: '副詞', v: '動詞', c: '接続詞', p: '前置詞', r: '関係詞・代名詞', k: '注目' };

const blockHtml = (b) => {
  switch (b.t) {
    case 'lead':
      return `<p class="n-lead">${fmt(b.text)}</p>`;
    case 'h':
      return `<h3 class="n-h">${fmt(b.text)}</h3>`;
    case 'p':
      return `<p class="n-p">${fmt(b.text)}</p>`;
    case 'tip':
      return `<p class="n-tip"><b>ポイント</b>${fmt(b.text)}</p>`;
    case 'legend':
      return `<p class="n-legend">${b.keys.map((k) => `<mark class="hl-${k}">${LEGEND[k]}</mark>`).join('')}</p>`;
    case 'ex':
      return `<div class="n-ex"><p class="n-en">${fmt(b.en)}</p>${b.ja ? `<p class="n-ja">${fmt(b.ja)}</p>` : ''}${
        b.note ? `<p class="n-exnote">${fmt(b.note)}</p>` : ''
      }</div>`;
    case 'table':
      return `<div class="n-table-wrap"><table class="n-table cols-${b.head.length}"><thead><tr>${b.head
        .map((h) => `<th>${fmt(h)}</th>`)
        .join('')}</tr></thead><tbody>${b.rows
        .map((r) => `<tr>${r.map((c) => `<td>${fmt(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`;
    default:
      return '';
  }
};

const stemHtml = (q, fill) => {
  const [before, after] = q.stem.split(BLANK);
  const mid = fill == null ? '<span class="blank">&nbsp;</span>' : `<span class="fill">${esc(fill)}</span>`;
  return `${esc(before)}${mid}${esc(after ?? '')}`;
};

export function createGrammar({ store, showView, onToast }) {
  const $ = (id) => document.getElementById(id);

  let questions = null; // loaded lazily
  let byId = new Map();
  let units = []; // [{ name, group, count }]
  let cats = []; // [{ key, title, names }]
  let catOfUnit = new Map();
  let loading = null;
  let session = null;

  const settings = Object.assign(
    { scope: 'all', target: 'all', order: 'seq', count: '10' },
    loadJSON(SETTINGS_KEY, {}),
  );
  const saveSettings = () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

  // stats: { [id]: { ok, ng, last, lastOk } } — 毎回 localStorage から読み直す（インポート直後にも整合させるため）
  const getStats = () => loadJSON(GRAMMAR_STATS_KEY, {});
  const putStats = (s) => localStorage.setItem(GRAMMAR_STATS_KEY, JSON.stringify(s));

  const speakOpts = () => ({
    accent: store.settings.accent,
    rate: store.settings.rate,
    nativeAudio: false, // 文はTTSで読む
    voiceURI: store.settings.voiceURI,
  });

  const ensureLoaded = () => {
    if (questions) return Promise.resolve();
    if (!loading) {
      loading = fetch('./data/grammar.json')
        .then((r) => {
          if (!r.ok) throw new Error(`grammar.json ${r.status}`);
          return r.json();
        })
        .then((data) => {
          questions = data;
          byId = new Map(data.map((q) => [q.id, q]));
          const seen = new Map();
          for (const q of data) {
            if (!seen.has(q.unit)) seen.set(q.unit, { name: q.unit, group: q.group, count: 0 });
            seen.get(q.unit).count++;
          }
          units = [...seen.values()];
          // 各分野に属する単元名を確定（定義にない単元は「その他」へ）
          const used = new Set();
          cats = CATEGORIES.map((c) => {
            const names = c.group
              ? units.filter((u) => u.group === c.group).map((u) => u.name)
              : c.units.filter((n) => seen.has(n));
            names.forEach((n) => used.add(n));
            return { ...c, names };
          });
          const rest = units.filter((u) => !used.has(u.name)).map((u) => u.name);
          if (rest.length) cats.push({ key: 'other', title: 'その他', names: rest });
          cats = cats.filter((c) => c.names.length);
          catOfUnit = new Map(cats.flatMap((c) => c.names.map((n) => [n, c])));
        })
        .catch((e) => {
          loading = null;
          throw e;
        });
    }
    return loading;
  };

  const isWrong = (s) => s && s.lastOk === false;

  const inScope = (q) => {
    const sc = settings.scope;
    if (sc === 'all') return true;
    if (sc.startsWith(CAT_PREFIX)) return catOfUnit.get(q.unit)?.key === sc.slice(CAT_PREFIX.length);
    return q.unit === sc;
  };
  const scopeLabel = () => {
    const sc = settings.scope;
    if (sc === 'all') return '全問';
    if (sc.startsWith(CAT_PREFIX)) return cats.find((c) => CAT_PREFIX + c.key === sc)?.title || '全問';
    return `${catOfUnit.get(sc)?.title || ''} ${sc}`.trim();
  };

  const getPool = () => {
    const stats = getStats();
    return questions.filter((q) => {
      if (!inScope(q)) return false;
      const s = stats[q.id];
      if (settings.target === 'new' && s) return false;
      if (settings.target === 'wrong' && !isWrong(s)) return false;
      return true;
    });
  };

  // ---------- ホーム（文法タブ） ----------
  const paintSeg = (id, val) => {
    $(id)
      .querySelectorAll('button')
      .forEach((b) => b.classList.toggle('on', b.dataset.v === val));
  };

  // set には「解き方」のまとめを結びつける（各分野の個別まとめを優先）
  const noteForCat = (key) => NOTES.find((n) => n.cat === key && n.key !== 'basics') || NOTES.find((n) => n.cat === key);

  const openCats = new Set(); // 単元を開いている分野

  const unitCard = (u, stats) => {
    const qs = questions.filter((q) => q.unit === u.name);
    const done = qs.filter((q) => stats[q.id]).length;
    const ok = qs.filter((q) => stats[q.id]?.lastOk).length;
    const wrong = qs.filter((q) => isWrong(stats[q.id])).length;
    const p = Math.round((ok / qs.length) * 100);
    return `<button type="button" class="g-unit${settings.scope === u.name ? ' on' : ''}" data-unit="${esc(u.name)}" style="--p:${p}%">
      <span class="gu-name">${esc(u.name.replace(/^(単元|セット)/, ''))}</span>
      <span class="gu-count">${done}/${qs.length}${wrong ? ` <em>✕${wrong}</em>` : ''}</span>
    </button>`;
  };

  const render = async () => {
    try {
      await ensureLoaded();
    } catch (e) {
      console.error(e);
      $('gStatTotal').textContent = '文法データの読み込みに失敗しました';
      return;
    }
    const stats = getStats();
    const answered = questions.filter((q) => stats[q.id]);
    const okCount = answered.filter((q) => stats[q.id].lastOk).length;
    const wrongCount = answered.filter((q) => isWrong(stats[q.id])).length;
    let okSum = 0;
    let nSum = 0;
    for (const q of answered) {
      okSum += stats[q.id].ok;
      nSum += stats[q.id].ok + stats[q.id].ng;
    }

    $('gStatTotal').textContent = `Part 5 文法問題 全${questions.length}問（単元${units.filter((u) => u.group === 'unit').length}・セット${units.filter((u) => u.group === 'set').length}）`;
    $('gStatDone').textContent = answered.length;
    $('gStatOk').textContent = okCount;
    $('gStatWrong').textContent = wrongCount;
    $('gStatRate').textContent = nSum ? `${Math.round((okSum / nSum) * 100)}%` : '—';
    const pct = (okCount / questions.length) * 100;
    $('gBar').style.width = `${pct}%`;
    $('gPct').textContent = `${pct.toFixed(1)}%`;

    $('gToc').innerHTML = cats
      .map((c, i) => {
        const qs = questions.filter((q) => c.names.includes(q.unit));
        const ok = qs.filter((q) => stats[q.id]?.lastOk).length;
        const done = qs.filter((q) => stats[q.id]).length;
        const p = Math.round((ok / qs.length) * 100);
        const range = c.names.length > 1 ? `${c.names[0]}〜${c.names[c.names.length - 1].replace(/^\D+/, '')}` : c.names[0];
        const on = settings.scope === CAT_PREFIX + c.key;
        const unitObjs = c.names.map((n) => units.find((u) => u.name === n));
        const unitOn = c.names.includes(settings.scope);
        if (unitOn) openCats.add(c.key);
        const open = openCats.has(c.key);
        const note = noteForCat(c.key);
        const kind = c.key === 'set' ? 'セット' : '単元';
        return `<section class="g-cat${on || unitOn ? ' on' : ''}">
          <button type="button" class="g-cat-head" data-unit="${CAT_PREFIX}${c.key}" aria-pressed="${on}">
            <span class="g-cat-no">${i + 1}</span>
            <span class="g-cat-title">${esc(c.title)}</span>
            <span class="g-cat-sub">${esc(range)} ・ ${done}/${qs.length}問</span>
            <span class="g-cat-pct">${p}<small>%</small></span>
            <span class="meter mini"><span style="width:${p}%"></span></span>
          </button>
          <div class="g-cat-foot">
            ${note ? `<button type="button" class="g-note-btn" data-note="${note.key}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h13"/></svg>${c.key === 'set' ? '解き方' : 'まとめ'}</button>` : ''}
            <button type="button" class="g-units-toggle" data-toggle="${c.key}" aria-expanded="${open}">${kind}を選ぶ（${c.names.length}）<i aria-hidden="true"></i></button>
          </div>
          <div class="g-units"${open ? '' : ' hidden'}>${unitObjs.map((u) => unitCard(u, stats)).join('')}</div>
        </section>`;
      })
      .join('');
    $('gScopeAll').classList.toggle('on', settings.scope === 'all');

    paintSeg('gTargetSeg', settings.target);
    paintSeg('gOrderSeg', settings.order);
    paintSeg('gCountSeg', settings.count);

    const resume = loadJSON(RESUME_KEY, null);
    const validResume = resume && Array.isArray(resume.ids) && resume.index < resume.ids.length;
    $('gResumeBtn').hidden = !validResume;
    if (validResume) $('gResumeInfo').textContent = `${resume.index + 1}/${resume.ids.length}問`;

    const n = getPool().length;
    const count = Number(settings.count);
    const scopeText = scopeLabel();
    const emptyMsg = { new: '未回答の問題はありません', wrong: '間違えた問題はありません' };
    $('gPoolInfo').textContent = n
      ? `${scopeText}（対象 ${n}問 → ${count && count < n ? count : n}問）`
      : emptyMsg[settings.target] || '対象の問題がありません';
    $('gStartBtn').disabled = n === 0;
  };

  // ---------- 出題 ----------
  const persistResume = (nextIndex) => {
    if (!session) return;
    localStorage.setItem(
      RESUME_KEY,
      JSON.stringify({
        ids: session.items.map((q) => q.id),
        index: nextIndex,
        correct: session.correct,
        wrong: session.wrong.map((q) => q.id),
      }),
    );
  };
  const clearResume = () => localStorage.removeItem(RESUME_KEY);

  const renderQuestion = () => {
    const q = session.items[session.index];
    session.answered = false;
    stopSpeaking();

    $('gProgressBar').style.width = `${(session.index / session.items.length) * 100}%`;
    $('gNum').textContent = `${session.index + 1} / ${session.items.length}`;
    const s = getStats()[q.id];
    const hist = s ? `<span class="g-hist ${s.lastOk ? 'ok' : 'ng'}">前回${s.lastOk ? '○' : '✕'}（${s.ok}/${s.ok + s.ng}）</span>` : '<span class="g-hist">初出題</span>';
    $('gMeta').innerHTML = `<span class="badge sm bgram">${esc(q.unit)}</span><span>${esc(catOfUnit.get(q.unit)?.title || '')} 問${q.no}</span>${hist}`;
    $('gStem').innerHTML = stemHtml(q, null);

    const box = $('gChoices');
    box.innerHTML = '';
    q.choices.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.i = i;
      b.innerHTML = `<span class="g-letter">(${LETTERS[i]})</span>${esc(c)}`;
      b.addEventListener('click', () => answer(i));
      box.appendChild(b);
    });

    $('gExplain').hidden = true;
    $('gNextWrap').hidden = true;
    $('gquiz').querySelector('.scroll').scrollTop = 0;
  };

  const answer = (picked) => {
    if (!session || session.answered) return;
    session.answered = true;
    const q = session.items[session.index];
    const ok = picked === q.answer;

    const stats = getStats();
    const cur = stats[q.id] || { ok: 0, ng: 0 };
    if (ok) cur.ok++;
    else cur.ng++;
    cur.last = Date.now();
    cur.lastOk = ok;
    stats[q.id] = cur;
    putStats(stats);

    if (ok) session.correct++;
    else session.wrong.push(q);
    persistResume(session.index + 1);

    $('gChoices')
      .querySelectorAll('button')
      .forEach((b) => {
        const i = Number(b.dataset.i);
        b.disabled = true;
        if (i === q.answer) b.classList.add('correct');
        else if (i === picked) b.classList.add('wrong');
        else b.classList.add('dim');
      });
    $('gStem').innerHTML = stemHtml(q, q.choices[q.answer]);

    $('gVerdict').textContent = ok ? '正解！' : `不正解（選択：(${LETTERS[picked]}) ${q.choices[picked]}）`;
    $('gExplain').className = `g-explain ${ok ? 'ok' : 'ng'}`;
    $('gAnswer').textContent = `正答 (${LETTERS[q.answer]}) ${q.choices[q.answer]}`;
    $('gExplainText').textContent = q.explain;
    $('gJa').textContent = q.ja;
    $('gExplain').hidden = false;
    $('gNextWrap').hidden = false;
    $('gNextBtn').textContent = session.index + 1 < session.items.length ? '次へ' : '結果を見る';
    requestAnimationFrame(() => $('gExplain').scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  };

  const next = () => {
    if (!session || !session.answered) return;
    session.index++;
    if (session.index < session.items.length) renderQuestion();
    else showResult();
  };

  const wrongItem = (q) => `<li class="g-wrong">
      <div class="gw-head"><span class="badge sm bgram">${esc(q.unit)}</span><span>問${q.no}</span></div>
      <p class="gw-stem">${stemHtml(q, q.choices[q.answer])}</p>
      <p class="gw-ans">正答 (${LETTERS[q.answer]}) ${esc(q.choices[q.answer])}</p>
      <p class="gw-exp">${esc(q.explain)}</p>
      <p class="gw-ja">${esc(q.ja)}</p>
    </li>`;

  const showResult = () => {
    stopSpeaking();
    clearResume();
    const total = session.items.length;
    const ratio = total ? session.correct / total : 0;
    $('gResultCorrect').textContent = session.correct;
    $('gResultTotal').textContent = ` / ${total}問`;
    $('gResultMsg').textContent =
      `正答率 ${Math.round(ratio * 100)}%` + (session.wrong.length ? ` ・ 間違い ${session.wrong.length}問` : ' ・ 全問正解！');
    $('gWrongLabel').style.display = session.wrong.length ? '' : 'none';
    $('gWrongList').innerHTML = session.wrong.map(wrongItem).join('');
    $('gRetryBtn').style.display = session.wrong.length ? '' : 'none';
    showView('gresult');
    $('gResultBar').style.width = `${ratio * 100}%`;
  };

  const start = (items) => {
    if (!items.length) {
      onToast('出題できる問題がありません');
      return;
    }
    session = { items, index: 0, correct: 0, wrong: [], answered: false };
    persistResume(0);
    showView('gquiz');
    renderQuestion();
  };

  const startFromSettings = () => {
    let list = getPool();
    if (settings.order === 'random') list = shuffle(list);
    const count = Number(settings.count);
    start(count > 0 ? list.slice(0, count) : list);
  };

  const resume = async () => {
    await ensureLoaded();
    const r = loadJSON(RESUME_KEY, null);
    if (!r || !Array.isArray(r.ids)) return;
    const items = r.ids.map((id) => byId.get(id)).filter(Boolean);
    if (!items.length || r.index >= items.length) {
      clearResume();
      render();
      return;
    }
    session = {
      items,
      index: r.index,
      correct: r.correct || 0,
      wrong: (r.wrong || []).map((id) => byId.get(id)).filter(Boolean),
      answered: false,
    };
    showView('gquiz');
    renderQuestion();
  };

  // ---------- まとめ ----------
  let noteIndex = 0;
  let noteFrom = 'grammar';
  const sameGroup = (n) => NOTES.filter((x) => (x.group || 'p5') === (n.group || 'p5'));
  const openNote = (key, from) => {
    const i = NOTES.findIndex((n) => n.key === key);
    if (i < 0) return;
    if (from) noteFrom = from;
    noteIndex = i;
    const n = NOTES[i];
    const list = sameGroup(n);
    const pos = list.indexOf(n);
    stopSpeaking();
    $('nBackBtn').textContent = noteFrom === 'reading' ? '← 長文' : '← 文法';
    $('nNum').textContent = `まとめ ${pos + 1} / ${list.length}`;
    $('nBody').innerHTML = `<header class="n-head"><p class="n-kicker">${esc(n.short)}</p><h1>${esc(n.title)}</h1></header>${n.blocks
      .map(blockHtml)
      .join('')}`;
    const nextN = list[pos + 1];
    $('nNextBtn').hidden = !nextN;
    if (nextN) $('nNextBtn').textContent = '次のまとめ';
    $('nPracticeBtn').textContent = n.go === 'reading' ? '長文の問題を解く' : n.cat === 'set' ? '実戦セットを解く' : 'この分野の問題を解く';
    showView('gnote');
    $('gnote').querySelector('.scroll').scrollTop = 0;
  };

  const practiceNote = async () => {
    const n = NOTES[noteIndex];
    if (n.go === 'reading') {
      showView('reading');
      return;
    }
    try {
      await ensureLoaded();
    } catch {
      onToast('文法データの読み込みに失敗しました');
      return;
    }
    settings.scope = CAT_PREFIX + n.cat;
    saveSettings();
    const pool = getPool();
    if (!pool.length) {
      // 「未回答」「間違えた問題」で絞って0問なら、分野の全問から出す
      settings.target = 'all';
      saveSettings();
    }
    startFromSettings();
  };

  $('gIntroBtn').addEventListener('click', () => openNote('basics', 'grammar'));
  $('nBackBtn').addEventListener('click', () => showView(noteFrom));
  $('nNextBtn').addEventListener('click', () => {
    const list = sameGroup(NOTES[noteIndex]);
    const nextN = list[list.indexOf(NOTES[noteIndex]) + 1];
    if (nextN) openNote(nextN.key);
  });
  $('nPracticeBtn').addEventListener('click', practiceNote);

  // ---------- イベント ----------
  const onUnitClick = (e) => {
    const nb = e.target.closest('[data-note]');
    if (nb) {
      openNote(nb.dataset.note, 'grammar');
      return;
    }
    const tb = e.target.closest('[data-toggle]');
    if (tb) {
      const k = tb.dataset.toggle;
      if (openCats.has(k)) openCats.delete(k);
      else openCats.add(k);
      const sec = tb.closest('.g-cat');
      const open = openCats.has(k);
      tb.setAttribute('aria-expanded', open);
      sec.querySelector('.g-units').hidden = !open;
      return;
    }
    const b = e.target.closest('[data-unit]');
    if (!b) return;
    settings.scope = settings.scope === b.dataset.unit ? 'all' : b.dataset.unit;
    saveSettings();
    render();
  };
  $('gToc').addEventListener('click', onUnitClick);
  $('gScopeAll').addEventListener('click', () => {
    settings.scope = 'all';
    saveSettings();
    render();
  });

  for (const [id, key] of [
    ['gTargetSeg', 'target'],
    ['gOrderSeg', 'order'],
    ['gCountSeg', 'count'],
  ]) {
    $(id).addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      settings[key] = b.dataset.v;
      saveSettings();
      render();
    });
  }

  $('gStartBtn').addEventListener('click', startFromSettings);
  $('gResumeBtn').addEventListener('click', resume);
  $('gNextBtn').addEventListener('click', next);
  $('gSpeakBtn').addEventListener('click', () => {
    if (!session) return;
    const q = session.items[session.index];
    speakText(q.stem.replace(BLANK, q.choices[q.answer]), speakOpts());
  });

  $('gQuitBtn').addEventListener('click', () => {
    stopSpeaking();
    const done = session ? session.index + (session.answered ? 1 : 0) : 0;
    if (!session || done === 0) {
      clearResume();
      showView('grammar');
      return;
    }
    if (done >= session.items.length) {
      showResult();
      return;
    }
    showView('grammar');
    onToast('「続きから」で再開できます');
  });

  $('gRetryBtn').addEventListener('click', () => {
    if (session?.wrong?.length) start(session.wrong.slice());
  });
  $('gBackBtn').addEventListener('click', () => showView('grammar'));

  document.addEventListener('keydown', (e) => {
    if (!session || !$('gquiz').classList.contains('active')) return;
    if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (session.answered) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        next();
      }
      return;
    }
    const k = e.key.toUpperCase();
    const i = /^[1-4]$/.test(k) ? Number(k) - 1 : LETTERS.indexOf(k);
    if (i >= 0) {
      e.preventDefault();
      answer(i);
    }
  });

  return { render, openNote };
}
