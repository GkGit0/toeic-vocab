/**
 * 長文読解（Part 6 長文穴埋め・Part 7 読解）: セット一覧、本文＋設問の分割画面、
 * 1問ずつ解答→解説、全訳、所要時間、回答履歴。
 * データ: js/reading-p6.js, js/reading-p7.js（タブを開いたときに読み込む）
 */

import { stopSpeaking } from './speech.js';

export const READING_STATS_KEY = 'toeic-reading-stats-v1';
const LETTERS = ['A', 'B', 'C', 'D'];

const GROUPS = [
  { key: 'p6', title: 'Part 6　長文穴埋め', sub: '1文書に空所4つ（文法・語彙・つなぎ語・文挿入）', part: 6 },
  { key: 'single', title: 'Part 7　1文書', sub: 'メール・広告・記事・チャットなど（1文書2〜4問）', part: 7 },
  { key: 'double', title: 'Part 7　2文書', sub: '2つの文書を照らし合わせる（5問）', part: 7 },
  { key: 'triple', title: 'Part 7　3文書', sub: '3つの文書を照らし合わせる（5問）', part: 7 },
];
// 本番の時間配分の目安（秒）
const TARGET_SEC = { p6: 150, single: 60, double: 330, triple: 390 };

const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]),
  );

const loadJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const hash = (s) => {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h;
};

// 正解の位置が偏らないよう、設問ごとに決まった位置へ正解を入れ替える。
// 文挿入（[1]〜[4]）と、数字・日付が順に並ぶ選択肢は並び順を保つ。
const ORDERED_RE = /^(On |In |At )?(\$?\d|\[|January|February|March|April|May|June|July|August|September|October|November|December)/;
const balance = (q, qid) => {
  if (q.type === '文挿入' && q.choices[0] === '[1]') return q;
  if (q.choices.every((c) => ORDERED_RE.test(c))) return q;
  const target = hash(qid) % 4;
  if (target === q.a) return q;
  const choices = q.choices.slice();
  [choices[q.a], choices[target]] = [choices[target], choices[q.a]];
  return { ...q, choices, a: target };
};

const fmtTime = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

export function createReading({ showView, onToast, openNote }) {
  const $ = (id) => document.getElementById(id);

  let sets = null;
  let loading = null;
  let session = null;
  let timer = null;

  const getStats = () => loadJSON(READING_STATS_KEY, {});
  const putStats = (s) => localStorage.setItem(READING_STATS_KEY, JSON.stringify(s));
  const groupOf = (set) => (set.part === 6 ? 'p6' : set.group);
  const targetOf = (set) => (groupOf(set) === 'single' ? TARGET_SEC.single * set.qs.length : TARGET_SEC[groupOf(set)]);

  const ensureLoaded = () => {
    if (sets) return Promise.resolve();
    if (!loading) {
      loading = Promise.all([import('./reading-p6.js'), import('./reading-p7.js')])
        .then(([p6, p7]) => {
          sets = [...p6.PART6, ...p7.PART7].map((s) => ({
            ...s,
            qs: s.qs.map((q, i) => ({ ...balance(q, `${s.id}-${i}`), id: `${s.id}-${i}` })),
          }));
        })
        .catch((e) => {
          loading = null;
          throw e;
        });
    }
    return loading;
  };

  // ---------- 一覧 ----------
  const setRow = (s, stats) => {
    const done = s.qs.filter((q) => stats[q.id]).length;
    const ok = s.qs.filter((q) => stats[q.id]?.lastOk).length;
    const state = done === 0 ? '' : ok === s.qs.length ? ' perfect' : ' tried';
    const labels = [...new Set(s.docs.map((d) => d.label.replace(/（.*?）/, '')))].join('＋');
    return `<button type="button" class="r-set${state}" data-set="${s.id}">
      <span class="r-set-kind">${esc(labels)}</span>
      <span class="r-set-title">${esc(s.title)}</span>
      <span class="r-set-meta">${s.qs.length}問 ・ 目安 ${fmtTime(targetOf(s))}</span>
      <span class="r-set-score">${done ? `<b>${ok}</b>/${s.qs.length}` : '未'}</span>
    </button>`;
  };

  const render = async () => {
    try {
      await ensureLoaded();
    } catch (e) {
      console.error(e);
      $('rStatTotal').textContent = '問題の読み込みに失敗しました';
      return;
    }
    const stats = getStats();
    const all = sets.flatMap((s) => s.qs);
    const answered = all.filter((q) => stats[q.id]);
    const ok = answered.filter((q) => stats[q.id].lastOk).length;
    const p6n = sets.filter((s) => s.part === 6).reduce((n, s) => n + s.qs.length, 0);
    $('rStatTotal').textContent = `オリジナル問題 全${all.length}問（Part 6：${p6n}問・Part 7：${all.length - p6n}問）`;
    $('rStatDone').textContent = answered.length;
    $('rStatOk').textContent = ok;
    $('rStatRate').textContent = answered.length ? `${Math.round((ok / answered.length) * 100)}%` : '—';
    $('rBar').style.width = `${(ok / all.length) * 100}%`;
    $('rPct').textContent = `${((ok / all.length) * 100).toFixed(1)}%`;

    $('rGroups').innerHTML = GROUPS.map((g) => {
      const list = sets.filter((s) => groupOf(s) === g.key);
      const n = list.reduce((k, s) => k + s.qs.length, 0);
      return `<section class="r-group">
        <div class="r-group-head"><h2 class="label">${esc(g.title)}</h2><span class="muted">${list.length}セット・${n}問</span></div>
        <p class="r-group-sub">${esc(g.sub)}</p>
        <div class="r-sets">${list.map((s) => setRow(s, stats)).join('')}</div>
      </section>`;
    }).join('');
  };

  // ---------- 本文 ----------
  const fillBody = (html, set) => {
    let out = html;
    if (set.part === 6) {
      out = out.replace(/\{(\d)\}/g, (_, n) => {
        const i = Number(n) - 1;
        const q = set.qs[i];
        const ans = session.answers[i];
        if (ans == null) return `<button type="button" class="r-blank" data-q="${i}">(${n})</button>`;
        const isSentence = q.type === '文挿入';
        return `<button type="button" class="r-blank done ${ans === q.a ? 'ok' : 'ng'}${isSentence ? ' sentence' : ''}" data-q="${i}"><small>${n}</small>${esc(q.choices[q.a])}</button>`;
      });
    }
    return out.replace(/\[(\d)\]/g, '<span class="r-pos">[$1]</span>');
  };

  const tableHtml = (t) =>
    `<div class="r-table-wrap"><table class="r-table"><thead><tr>${t.head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.rows
      .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
      .join('')}</tbody></table></div>`;

  const docHtml = (d, set) => {
    const meta = d.meta
      ? `<dl class="r-meta">${d.meta.map(([k, v]) => `<dt>${k}:</dt><dd>${v}</dd>`).join('')}</dl>`
      : '';
    const head = d.head ? `<p class="r-head">${d.head}</p>` : '';
    let body = '';
    if (d.kind === 'chat') {
      body = `<div class="r-chat">${d.msgs
        .map(
          ([name, time, text]) =>
            `<div class="r-msg"><p class="r-msg-top"><b>${esc(name)}</b><span>${esc(time)}</span></p><p class="r-msg-text">${esc(text)}</p></div>`,
        )
        .join('')}</div>`;
    } else {
      body = d.body.map((p) => (typeof p === 'string' ? `<p>${fillBody(p, set)}</p>` : tableHtml(p.table))).join('');
    }
    const ja = session.showJa ? `<div class="r-ja"><p class="r-ja-label">全訳</p>${d.ja.map((p) => `<p>${p}</p>`).join('')}</div>` : '';
    return `<article class="r-doc r-${d.kind}">${meta}${head}${body}${ja}</article>`;
  };

  const renderPassage = () => {
    const set = session.set;
    const tabs =
      set.docs.length > 1
        ? `<div class="r-tabs">${set.docs
            .map((d, i) => `<button type="button" data-doc="${i}" class="${i === session.doc ? 'on' : ''}"><b>${i + 1}</b>${esc(d.label)}</button>`)
            .join('')}</div>`
        : '';
    $('rPassage').innerHTML = `${tabs}<div class="r-doc-wrap">${docHtml(set.docs[session.doc], set)}</div>`;
    markCurrentBlank();
  };

  const markCurrentBlank = () => {
    if (session.set.part !== 6) return;
    $('rPassage')
      .querySelectorAll('.r-blank')
      .forEach((b) => b.classList.toggle('cur', Number(b.dataset.q) === session.index));
  };

  const scrollToBlank = () => {
    if (session.set.part !== 6) return;
    const b = $('rPassage').querySelector(`.r-blank[data-q="${session.index}"]`);
    if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // ---------- 設問 ----------
  const stemOf = (set, q, i) => {
    if (set.part === 6) return `空所 <b>(${i + 1})</b> に入る最も適切なものを選んでください。`;
    return q.q;
  };

  const renderQuestion = () => {
    const set = session.set;
    const i = session.index;
    const q = set.qs[i];
    const ans = session.answers[i];
    const nav = set.qs
      .map((qq, k) => {
        const a = session.answers[k];
        const st = a == null ? '' : a === qq.a ? ' ok' : ' ng';
        return `<button type="button" data-goto="${k}" class="r-nav-b${k === i ? ' cur' : ''}${st}">${k + 1}</button>`;
      })
      .join('');
    const choices = q.choices
      .map((c, k) => {
        let cls = '';
        if (ans != null) cls = k === q.a ? 'correct' : k === ans ? 'wrong' : 'dim';
        return `<button type="button" data-choice="${k}" class="${cls}"${ans != null ? ' disabled' : ''}><span class="g-letter">(${LETTERS[k]})</span><span>${c}</span></button>`;
      })
      .join('');
    const explain =
      ans != null
        ? `<div class="g-explain r-explain ${ans === q.a ? 'ok' : 'ng'}">
            <p class="verdict">${ans === q.a ? '正解！' : '不正解'}</p>
            <p class="g-answer">正答 (${LETTERS[q.a]}) ${q.choices[q.a]}</p>
            <p class="g-exp-text">${esc(q.exp)}</p>
          </div>`
        : '';
    const allDone = session.answers.every((a) => a != null);
    const nextLabel = i + 1 < set.qs.length ? '次の問題' : allDone ? '結果を見る' : '未回答の問題へ';
    $('rQPane').innerHTML = `
      <div class="r-nav">${nav}<span class="r-type">${esc(q.type)}</span></div>
      <p class="r-stem">${stemOf(set, q, i)}</p>
      <div class="choices g-choices r-choices">${choices}</div>
      ${explain}
      ${ans != null ? `<button type="button" class="btn-primary r-next" id="rNextBtn">${nextLabel}</button>` : ''}
    `;
    $('rQPane').scrollTop = 0;
    markCurrentBlank();
  };

  const renderSummary = () => {
    const set = session.set;
    const ok = set.qs.filter((q, i) => session.answers[i] === q.a).length;
    const sec = session.elapsed;
    const target = targetOf(set);
    const idx = sets.indexOf(set);
    const nextSet = sets[idx + 1];
    $('rQPane').innerHTML = `
      <div class="r-summary">
        <p class="result-label">このセットの結果</p>
        <p class="result-score"><b>${ok}</b><span> / ${set.qs.length}問</span></p>
        <p class="r-time">所要時間 <b>${fmtTime(sec)}</b>（目安 ${fmtTime(target)}）${
          sec <= target ? '<span class="ok">目安内！</span>' : '<span class="ng">目安オーバー</span>'
        }</p>
        <div class="r-nav r-nav-sum">${set.qs
          .map((q, k) => `<button type="button" data-goto="${k}" class="r-nav-b ${session.answers[k] === q.a ? 'ok' : 'ng'}">${k + 1}</button>`)
          .join('')}<span class="muted">番号で解説を見直せます</span></div>
        <button type="button" class="btn-ghost r-sum-btn" id="rJaBtn">${session.showJa ? '全訳を隠す' : '全訳を見る'}</button>
        <div class="r-sum-row">
          <button type="button" class="btn-ghost" id="rRetryBtn">解き直す</button>
          ${nextSet ? `<button type="button" class="btn-primary" id="rNextSetBtn">次のセットへ</button>` : `<button type="button" class="btn-primary" id="rBackListBtn">一覧へ</button>`}
        </div>
      </div>`;
    $('rQPane').scrollTop = 0;
  };

  const tick = () => {
    if (!session || session.finished) return;
    session.elapsed = Math.round((Date.now() - session.start) / 1000);
    $('rTimer').textContent = fmtTime(session.elapsed);
    $('rTimer').classList.toggle('over', session.elapsed > targetOf(session.set));
  };

  const openSet = (id) => {
    const set = sets.find((s) => s.id === id);
    if (!set) return;
    stopSpeaking();
    session = { set, index: 0, doc: 0, answers: set.qs.map(() => null), start: Date.now(), elapsed: 0, finished: false, showJa: false };
    $('rTitle').textContent = `${set.part === 6 ? 'Part 6' : 'Part 7'}　${set.title}`;
    $('rTimer').textContent = '0:00';
    $('rTimer').classList.remove('over');
    clearInterval(timer);
    timer = setInterval(tick, 1000);
    showView('rquiz');
    renderPassage();
    renderQuestion();
    $('rPassage').scrollTop = 0;
  };

  const answer = (k) => {
    const i = session.index;
    if (session.answers[i] != null) return;
    const q = session.set.qs[i];
    session.answers[i] = k;
    const ok = k === q.a;
    const stats = getStats();
    const cur = stats[q.id] || { ok: 0, ng: 0 };
    if (ok) cur.ok++;
    else cur.ng++;
    cur.last = Date.now();
    cur.lastOk = ok;
    stats[q.id] = cur;
    putStats(stats);
    if (session.answers.every((a) => a != null)) {
      session.finished = true;
      tick();
      session.elapsed = Math.round((Date.now() - session.start) / 1000);
      clearInterval(timer);
    }
    if (session.set.part === 6) renderPassage();
    renderQuestion();
    requestAnimationFrame(() => $('rQPane').querySelector('.r-explain')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  };

  const goto = (k) => {
    session.index = k;
    renderQuestion();
    scrollToBlank();
  };

  const next = () => {
    const n = session.set.qs.length;
    if (session.index + 1 < n) {
      goto(session.index + 1);
      return;
    }
    const firstOpen = session.answers.findIndex((a) => a == null);
    if (firstOpen >= 0) goto(firstOpen);
    else renderSummary();
  };

  const quit = () => {
    clearInterval(timer);
    session = null;
    showView('reading');
  };

  // ---------- イベント ----------
  $('rGroups').addEventListener('click', (e) => {
    const b = e.target.closest('[data-set]');
    if (b) openSet(b.dataset.set);
  });
  $('rNote6Btn').addEventListener('click', () => openNote('part6', 'reading'));
  $('rNote7Btn').addEventListener('click', () => openNote('part7', 'reading'));
  $('rQuitBtn').addEventListener('click', quit);
  $('rSizeBtn').addEventListener('click', () => {
    const big = $('rquiz').classList.toggle('passage-big');
    $('rSizeBtn').textContent = big ? '設問を広く' : '本文を広く';
  });

  $('rPassage').addEventListener('click', (e) => {
    const t = e.target.closest('[data-doc]');
    if (t) {
      session.doc = Number(t.dataset.doc);
      renderPassage();
      $('rPassage').scrollTop = 0;
      return;
    }
    const b = e.target.closest('.r-blank');
    if (b) goto(Number(b.dataset.q));
  });

  $('rQPane').addEventListener('click', (e) => {
    if (!session) return;
    const c = e.target.closest('[data-choice]');
    if (c) return answer(Number(c.dataset.choice));
    const g = e.target.closest('[data-goto]');
    if (g) return goto(Number(g.dataset.goto));
    const id = e.target.closest('button')?.id;
    if (id === 'rNextBtn') return next();
    if (id === 'rJaBtn') {
      session.showJa = !session.showJa;
      renderPassage();
      renderSummary();
      return;
    }
    if (id === 'rRetryBtn') return openSet(session.set.id);
    if (id === 'rNextSetBtn') return openSet(sets[sets.indexOf(session.set) + 1].id);
    if (id === 'rBackListBtn') return quit();
  });

  document.addEventListener('keydown', (e) => {
    if (!session || !$('rquiz').classList.contains('active')) return;
    if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = session.index;
    if (session.answers[i] != null) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if ($('rNextBtn')) next();
      }
      return;
    }
    const k = e.key.toUpperCase();
    const n = /^[1-4]$/.test(k) ? Number(k) - 1 : LETTERS.indexOf(k);
    if (n >= 0) {
      e.preventDefault();
      answer(n);
    }
  });

  return { render };
}
