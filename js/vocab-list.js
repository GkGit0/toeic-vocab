/**
 * Chunked, smooth Vocabulary Browser (単語帳) with Red-Sheet mask mode.
 */

import { speakText } from './speech.js';

const PAGE_SIZE = 50;

const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]),
  );

export function badgeClass(w) {
  if (w.idiom) return 'bidiom';
  return `b${w.target_score}`;
}

export function badgeLabel(w) {
  return w.idiom ? `熟語 ${w.target_score}` : String(w.target_score);
}

export function createVocabList({ words, store, onToast }) {
  const $ = (id) => document.getElementById(id);

  let levelFilter = 'all';
  let statusFilter = 'all';
  let catFilter = 'all';
  let sortBy = 'freq';
  let masked = false;
  let shownLimit = PAGE_SIZE;
  let currentFiltered = [];

  // Populate category select
  const cats = [...new Set(words.map((w) => w.category).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'ja'),
  );
  const catSel = $('listCatSel');
  for (const cat of cats) {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = `分野：${cat}`;
    catSel.appendChild(opt);
  }

  const renderItem = (w) => {
    const known = store.isKnown(w.id);
    const dot = known || store.isMastered(w.id) ? 'ok' : store.isWeak(w.id) ? 'ng' : '';
    const freqTag = w.tsl_rank > 0 ? `<span class="wl-freq">TSL #${w.tsl_rank}</span>` : '';
    return `<li class="${known ? 'known' : ''}" data-word-id="${esc(w.id)}">
      <span class="dot ${dot}"></span>
      <div class="wl-main">
        <div class="wl-head">
          <span class="wl-word">${esc(w.word)}</span>
          <span class="badge sm ${badgeClass(w)}">${badgeLabel(w)}</span>
          <span class="wl-pos">${esc(w.idiom ? '熟語' : w.pos)} · ${esc(w.category)}</span>
          ${freqTag}
        </div>
        <div class="wl-mean">${esc(w.meaning)}</div>
        <div class="wl-ex">${esc(w.example)}</div>
        <div class="wl-ja">${esc(w.exampleJa)}</div>
      </div>
      <div class="wl-btns">
        <button type="button" class="wl-speak" data-say="${esc(w.word)}" aria-label="発音">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>
        </button>
        <button type="button" class="wl-know${known ? ' on' : ''}" data-know="${esc(w.id)}" aria-label="覚えた印">✓</button>
      </div>
    </li>`;
  };

  const applyFilters = () => {
    const q = $('search').value.trim().toLowerCase();
    const filtered = words.filter((w) => {
      if (levelFilter === 'idiom') {
        if (!w.idiom) return false;
      } else if (levelFilter !== 'all') {
        if (w.idiom || String(w.target_score) !== levelFilter) return false;
      }

      if (catFilter !== 'all' && w.category !== catFilter) return false;

      if (statusFilter === 'new' && store.getStat(w.id)) return false;
      if (statusFilter === 'due' && !store.isDue(w.id)) return false;
      if (statusFilter === 'weak' && !store.isWeak(w.id)) return false;
      if (statusFilter === 'mastered' && !store.isMastered(w.id)) return false;
      if (statusFilter === 'known' && !store.isKnown(w.id)) return false;

      if (q) {
        const hit =
          w.word.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q) ||
          w.example.toLowerCase().includes(q) ||
          w.exampleJa.includes(q);
        if (!hit) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'alpha') return a.word.localeCompare(b.word);
      if (sortBy === 'level') return a.target_score - b.target_score || a.word.localeCompare(b.word);
      if (sortBy === 'weak') {
        const wa = store.isWeak(a.id) ? 1 : 0;
        const wb = store.isWeak(b.id) ? 1 : 0;
        if (wa !== wb) return wb - wa;
      }
      // Default: freq (TSL rank first, then target_score)
      const ra = a.tsl_rank > 0 ? a.tsl_rank : 9999;
      const rb = b.tsl_rank > 0 ? b.tsl_rank : 9999;
      return ra - rb || a.target_score - b.target_score || a.word.localeCompare(b.word);
    });

    return filtered;
  };

  const paintList = () => {
    const ul = $('wordList');
    ul.classList.toggle('masked', masked);
    const slice = currentFiltered.slice(0, shownLimit);
    ul.innerHTML = slice.map(renderItem).join('');
    $('listCount').textContent = `${currentFiltered.length}語中 ${slice.length}語表示`;

    const moreWrap = $('listMoreWrap');
    const remain = currentFiltered.length - slice.length;
    moreWrap.hidden = remain <= 0;
    if (remain > 0) {
      $('listMoreBtn').textContent = `さらに表示（残り ${remain}語）`;
    }
  };

  const render = () => {
    shownLimit = PAGE_SIZE;
    currentFiltered = applyFilters();
    paintList();
  };

  // Segmented level buttons
  const seg = $('listLevelSeg');
  const paintSeg = () => {
    seg.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('on', b.dataset.v === levelFilter);
    });
  };
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    levelFilter = b.dataset.v;
    paintSeg();
    render();
  });
  paintSeg();

  $('search').addEventListener('input', render);
  $('listStatusSel').addEventListener('change', (e) => {
    statusFilter = e.target.value;
    render();
  });
  $('listCatSel').addEventListener('change', (e) => {
    catFilter = e.target.value;
    render();
  });
  $('listSortSel').addEventListener('change', (e) => {
    sortBy = e.target.value;
    render();
  });
  $('listMoreBtn').addEventListener('click', () => {
    shownLimit += PAGE_SIZE;
    paintList();
  });

  // Red-sheet toggle
  $('redSheetBtn').addEventListener('click', () => {
    masked = !masked;
    const btn = $('redSheetBtn');
    btn.classList.toggle('on', masked);
    btn.setAttribute('aria-pressed', String(masked));
    btn.textContent = masked ? '赤シート：ON' : '赤シート：OFF';
    $('wordList').classList.toggle('masked', masked);
  });

  // Delegated click inside wordList (speak, toggle known, reveal masked card)
  $('wordList').addEventListener('click', (e) => {
    const sayBtn = e.target.closest('[data-say]');
    if (sayBtn) {
      speakText(sayBtn.dataset.say, {
        accent: store.settings.accent,
        rate: store.settings.rate,
        nativeAudio: store.settings.nativeAudio,
        voiceURI: store.settings.voiceURI,
      });
      return;
    }
    const knowBtn = e.target.closest('[data-know]');
    if (knowBtn) {
      const on = store.toggleKnown(knowBtn.dataset.know);
      knowBtn.classList.toggle('on', on);
      knowBtn.closest('li')?.classList.toggle('known', on);
      onToast(on ? '✓ 覚えた印をつけました（出題対象外）' : '✓ 印を外しました');
      return;
    }
    if (masked) {
      const li = e.target.closest('li');
      if (li) li.classList.toggle('revealed');
    }
  });

  return { render, renderItem };
}
