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
