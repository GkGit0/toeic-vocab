/**
 * Smart Part-5 style cloze (fill-in-the-blank) matcher for example sentences.
 */

const IRREGULAR = {
  be: "be|is|are|was|were|been|being|am",
  take: "take|takes|took|taken|taking",
  come: "come|comes|came|coming",
  go: "go|goes|went|gone|going",
  bring: "bring|brings|brought|bringing",
  draw: "draw|draws|drew|drawn|drawing",
  fall: "fall|falls|fell|fallen|falling",
  lead: "lead|leads|led|leading",
  lay: "lay|lays|laid|laying",
  pay: "pay|pays|paid|paying",
  send: "send|sends|sent|sending",
  hold: "hold|holds|held|holding",
  give: "give|gives|gave|given|giving",
  get: "get|gets|got|gotten|getting",
  make: "make|makes|made|making",
  keep: "keep|keeps|kept|keeping",
  see: "see|sees|saw|seen|seeing",
  find: "find|finds|found|finding",
  run: "run|runs|ran|running",
  hang: "hang|hangs|hung|hanging",
  sit: "sit|sits|sat|sitting",
  stand: "stand|stands|stood|standing",
  write: "write|writes|wrote|written|writing",
  leave: "leave|leaves|left|leaving",
  buy: "buy|buys|bought|buying",
  sell: "sell|sells|sold|selling",
  wear: "wear|wears|wore|worn|wearing",
  put: "put|puts|putting",
  cut: "cut|cuts|cutting",
  set: "set|sets|setting",
  hear: "hear|hears|heard|hearing",
  pick: "pick|picks|picked|picking",
  lose: "lose|loses|lost|losing",
  build: "build|builds|built|building",
  teach: "teach|teaches|taught|teaching",
  think: "think|thinks|thought|thinking",
  feel: "feel|feels|felt|feeling",
  meet: "meet|meets|met|meeting",
  tell: "tell|tells|told|telling",
  say: "say|says|said|saying",
  win: "win|wins|won|winning",
  begin: "begin|begins|began|begun|beginning",
  break: "break|breaks|broke|broken|breaking",
  rise: "rise|rises|rose|risen|rising",
  grow: "grow|grows|grew|grown|growing",
  show: "show|shows|showed|shown|showing",
  forbid: "forbid|forbids|forbade|forbidden|forbidding",
  mislead: "mislead|misleads|misled|misleading",
  oversee: "oversee|oversees|oversaw|overseen|overseeing",
  "one's": "my|your|his|her|its|our|their|one's",
};

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function tokenRe(t) {
  const k = t.toLowerCase();
  if (IRREGULAR[k]) return `(?:${IRREGULAR[k]})`;
  if (/^[a-z]+$/.test(k) && k.length > 3) {
    if (k.endsWith('e')) return `${escRe(k.slice(0, -1))}[a-z]*`;
    if (k.endsWith('y')) return `${escRe(k.slice(0, -1))}(?:y|ie|i)[a-z]*`;
    return `${escRe(k)}[a-z]*`;
  }
  return `${escRe(k)}(?:s|es|d|ed|ing)?`;
}

const clozeCache = new Map();

export function clozeOf(wordObj) {
  if (!wordObj || !wordObj.example) return null;
  if (clozeCache.has(wordObj.id)) return clozeCache.get(wordObj.id);

  const tokens = wordObj.word
    .replace(/[(),]/g, ' ')
    .split(/[\s-]+/)
    .filter(Boolean);
  if (!tokens.length) {
    clozeCache.set(wordObj.id, null);
    return null;
  }

  const re = new RegExp(
    `(^|[^A-Za-z])(${tokens.map(tokenRe).join('[\\s-]+')})(?![A-Za-z])`,
    'i',
  );
  const m = wordObj.example.match(re);
  const res = m
    ? {
        before: wordObj.example.slice(0, m.index + m[1].length),
        hit: m[2],
        after: wordObj.example.slice(m.index + m[0].length),
      }
    : null;
  clozeCache.set(wordObj.id, res);
  return res;
}

/* ---------- 選択肢の語形合わせ ----------
 * 例文中の正解が活用形（-s / -ed / -ing / be動詞の変化）のとき、
 * ダミー選択肢も同じ形に揃えて「形だけで正解が分かる」状態を防ぐ。
 */

const BE_FORMS = new Set(['is', 'are', 'was', 'were', 'been', 'being', 'am']);
const NONVERB_HEAD = new Set([
  'in', 'on', 'as', 'out', 'at', 'with', 'ahead', 'behind', 'due', 'prior', 'up', 'by',
  'contrary', 'pending', 'pertaining', 'provided', 'regardless', 'without', 'according',
]);
const IRREGULAR_FORMS = new Set(
  Object.entries(IRREGULAR)
    .filter(([k]) => k !== "one's")
    .flatMap(([, v]) => v.split('|')),
);
const SKIP_VERB = new Set(['have', 'do', 'be']);
// 規則変化させてはいけない不規則動詞（IRREGULAR 表にないもの）
const EXTRA_IRREGULAR = new Set(
  ('rewrite cost broadcast forecast spend lend bid upset hit let quit shut spread overcome become ' +
    'undertake withdraw understand sleep feed fly light deal mean overpay prepay repay outsell ' +
    'override undergo foresee withhold uphold overtake mistake rebuild resend resell retell ' +
    'rethink offset reset input output outdo seek speak steal strike choose drive ride arise ' +
    'freeze forgive forget bend bind dig eat fight flee hide know lie shake sink spin split ' +
    'stick swear sweep tear throw wake weave wind bet cast burst hurt read shoot slide swing ' +
    'telecast overspend overdo overhear oversell undersell underpay withstand mislay overthrow')
    .split(' '),
);
// 複数形にしない名詞（不可算・常に複数形・不規則複数）
const NO_PLURAL = new Set(
  ('luggage baggage equipment furniture information advice junk congestion satisfaction ' +
    'merchandise machinery stationery clothing feedback knowledge research software hardware ' +
    'staff personnel mail traffic weather news money cash access evidence homework scenery ' +
    'transportation transport attire cargo freight produce footage legislation ' +
    'healthcare consumption attendance mileage expertise insurance publicity maintenance transit ' +
    'wildlife recruitment garbage waste trash litter pollution flextime overtime payroll signage ' +
    'packaging seating catering housing funding advertising marketing accounting shipping ' +
    'landscaping plumbing recycling parking employment unemployment management productivity ' +
    'efficiency punctuality hospitality enthusiasm gratitude patience prosperity inflation ' +
    'consent assistance turnover legislation ' +
    'criterion phenomenon medium person child datum analysis crisis basis thesis')
    .split(' '),
);
const CVC = /(?:[^aeiou][aeiou]|qu[aeiou])[^aeiouwxy]$/;

const splitTokens = (s) => s.replace(/[(),]/g, ' ').split(/[\s-]+/).filter(Boolean);

function sForm(v) {
  if (SKIP_VERB.has(v) || /o$/.test(v)) return null;
  if (/s$/.test(v) && !/(ss|us)$/.test(v)) return null; // sales, earnings など
  if (/(s|x|z|ch|sh)$/.test(v)) return v + 'es';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
  return v + 's';
}
function edForm(v) {
  if (SKIP_VERB.has(v) || IRREGULAR[v] || EXTRA_IRREGULAR.has(v) || /c$/.test(v)) return null;
  if (/e$/.test(v)) return v + 'd';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ied';
  if (CVC.test(v)) return null; // 子音重ね（plan→planned 等）は判定が曖昧なので使わない
  return v + 'ed';
}
function ingForm(v) {
  if (SKIP_VERB.has(v) || /ie$/.test(v) || /c$/.test(v)) return null;
  if (/ee$/.test(v)) return v + 'ing';
  if (/e$/.test(v)) return v.slice(0, -1) + 'ing';
  if (CVC.test(v)) return null;
  return v + 'ing';
}
const INFLECT = { s: sForm, ed: edForm, ing: ingForm };

function formTag(base, hit) {
  if (base === hit) return 'base';
  if (base === 'be' && BE_FORMS.has(hit)) return `be:${hit}`;
  if (hit === base + 's' || hit === base + 'es' || hit === sForm(base)) return 's';
  if (/ing$/.test(hit) && !/ing$/.test(base)) return 'ing';
  if (/(ed|en|aid)$/.test(hit) || IRREGULAR_FORMS.has(hit)) return 'ed';
  return null;
}

// be動詞の活用 → 一般動詞の対応形
const BE_TO_TAG = { is: 's', are: 'base', am: 'base', was: 'ed', were: 'ed', been: 'ed', being: 'ing' };
// 一般動詞の形 → be動詞の対応形（ed は過去/過去分詞が曖昧なので使わない）
const TAG_TO_BE = { base: 'be', s: 'is', ing: 'being' };

const posSet = (p) => new Set(String(p || '').split('/'));
const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * 例文穴埋め用の選択肢アダプタ。
 * 返り値: { correct, display(cand) -> string|null, prefer(cand) -> bool } または null（調整不要）
 */
export function clozeAdapter(target) {
  const c = clozeOf(target);
  if (!c) return null;
  const capitalize = /^[A-Z]/.test(c.hit) && !/^[A-Z]/.test(target.word);
  const bt = splitTokens(target.word).map((t) => t.toLowerCase());
  const ht = splitTokens(c.hit).map((t) => t.toLowerCase());

  let tag = 'base';
  if (!target.idiom) {
    const b = target.word.toLowerCase();
    const h = c.hit.toLowerCase();
    tag = formTag(b, h);
  } else if (bt.length === ht.length) {
    const diff = bt.map((b, i) => (b === ht[i] ? -1 : i)).filter((i) => i >= 0);
    if (diff.length === 1 && diff[0] === 0) tag = formTag(bt[0], ht[0]);
    else if (diff.length) tag = null;
  } else {
    tag = null;
  }
  if (tag === 'base' && !capitalize) return null;
  if (tag === null) return null; // 想定外の変化は従来どおり原形表示

  const finish = (s) => (capitalize ? capFirst(s) : s);
  const tPos = posSet(target.pos);
  const isBe = tag.startsWith('be:');
  const beWord = isBe ? tag.slice(3) : null;
  const verbTag = isBe ? BE_TO_TAG[beWord] : tag;

  const display = (cand) => {
    const toks = cand.word.split(/\s+/);
    const head = toks[0].toLowerCase();
    if (tag === 'base') return finish(cand.word);
    if (!target.idiom) {
      if (/\s/.test(cand.word)) return null;
      const cPos = posSet(cand.pos);
      if (tag === 's') {
        const share = [...tPos].some((p) => (p === '名' || p === '動') && cPos.has(p));
        if (!share) return null;
        if (NO_PLURAL.has(head) && !cPos.has('動')) return null;
        if (NO_PLURAL.has(head) && tPos.has('名') && !tPos.has('動')) return null;
      } else if (!cPos.has('動')) return null;
      const f = INFLECT[tag](head);
      return f ? finish(f) : null;
    }
    // 熟語：先頭の動詞を活用させる
    if (NONVERB_HEAD.has(head)) return null;
    let first;
    if (head === 'be') first = isBe ? beWord : TAG_TO_BE[verbTag];
    else if (verbTag === 'base') first = head;
    else first = INFLECT[verbTag](head);
    if (!first) return null;
    return finish([first, ...toks.slice(1)].join(' '));
  };
  const prefer = (cand) => (isBe ? /^be\s/i.test(cand.word) : true);
  return { correct: c.hit, display, prefer };
}
