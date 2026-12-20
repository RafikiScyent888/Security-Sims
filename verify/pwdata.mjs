// pwdata.mjs: Password Policy Enforcement's eleven lists, checked as data against data/password-rules.js (the page's own rules).
// Every list: 24 different passwords; 4 strong random ones and a passphrase that meet every rule; one password for each of the nine
// rules that fails that rule and nothing else; ten everyday weak ones failing two or more. Each password really is what its type says.
// The last five passwords each met the policy when set. Every token a password may not contain is in the person's brief, is at least
// four characters, and isn't itself a dictionary word. The strong random ones hold no run of four letters (no word can hide in them).
// Every rule's explanation for every password says "Not met" exactly when the rule fails.
// node verify/pwdata.mjs [--plant]   (--plant: 8 planted faults, each must be caught)
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RULES_SRC = fs.readFileSync(path.join(ROOT, 'data', 'password-rules.js'), 'utf8');
const LISTS_SRC = fs.readFileSync(path.join(ROOT, 'data', 'password-lists.js'), 'utf8');
function load(rulesSrc, listsSrc) { const ctx = { window: {} }; vm.runInNewContext(rulesSrc, ctx); vm.runInNewContext(listsSrc, ctx); return { R: ctx.window.PWRULES, LISTS: ctx.window.PW_LISTS }; }
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

export function check(R, LISTS) {
  const fails = []; const bad = m => { if (fails.length < 40) fails.push(m); };
  const IDS = R.RULES.map(r => r.id);
  if (!Array.isArray(LISTS) || LISTS.length !== 11) bad(`${LISTS && LISTS.length} lists (want 11)`);
  for (const L of LISTS || []) {
    const at = L.id;
    if (L.passwords.length !== 24 || L.types.length !== 24) bad(`${at}: ${L.passwords.length} passwords, ${L.types.length} types`);
    if (new Set(L.passwords).size !== L.passwords.length) bad(`${at}: the same password twice`);
    if (![12, 14, 15, 16].includes(L.minLength)) bad(`${at}: minimum length ${L.minLength}`);
    const count = t => L.types.filter(x => x === t).length;
    if (count('strong') !== 4 || count('phrase') !== 1 || count('multi') !== 10) bad(`${at}: ${count('strong')} strong, ${count('phrase')} passphrase, ${count('multi')} everyday weak`);
    for (const k of IDS) if (count(k) !== 1) bad(`${at}: ${count(k)} passwords failing only "${k}"`);
    L.passwords.forEach((p, i) => {
      const t = L.types[i], e = R.evaluate(p, L), failing = IDS.filter(k => !e[k]);
      const ok = t === 'strong' || t === 'phrase' ? failing.length === 0 : t === 'multi' ? failing.length >= 2 : failing.length === 1 && failing[0] === t;
      if (!ok) bad(`${at} #${i + 1} "${p}": made as "${t}" but fails [${failing.join(', ')}]`);
      if (t === 'strong' && /[A-Za-z]{4}/.test(p)) bad(`${at} #${i + 1} "${p}": a strong random password with four letters in a row`);
      if (t === 'phrase' && !/[A-Za-z]{3,}[-.][A-Za-z]{3,}[-.][A-Za-z]{3,}/.test(p)) bad(`${at} #${i + 1} "${p}": not a passphrase`);
      if (R.strong(p, L) !== (failing.length === 0)) bad(`${at} #${i + 1}: strong() disagrees with the rules`);
      for (const k of IDS) {
        const x = R.explain(k, p, L);
        if (!x || (e[k] ? !x.startsWith('It does meet this') : !x.startsWith('Not met'))) bad(`${at} #${i + 1} ${k}: the explanation says "${(x || '').slice(0, 30)}"`);
      }
    });
    if (!Array.isArray(L.history) || L.history.length !== 5) bad(`${at}: ${L.history && L.history.length} previous passwords`);
    for (const h of L.history || []) if (!R.strong(h, { ...L, history: [] })) bad(`${at}: previous password "${h}" never met the policy`);
    const brief = (L.name + ' ' + L.role + ' ' + L.details.map(d => d.join(' ')).join(' ') + ' Larkspur Freight Co.').toLowerCase().replace(/[^a-z0-9 ]/g, '');
    const bday = (L.details.find(d => d[0] === 'Birthday') || [])[1] || '';
    for (const [t, why] of L.tokens) {
      if (t.length < 4) bad(`${at}: token "${t}" shorter than four characters`);
      if (R.dictWord(t)) bad(`${at}: token "${t}" is itself a dictionary word`);
      if (!why || why.length < 10) bad(`${at}: token "${t}" has no reason`);
      if (/^\d{4}$/.test(t) && /birth year/.test(why)) { if (!bday.includes(t)) bad(`${at}: birth year ${t} isn't the brief's birthday`); }
      else if (/^\d{4}$/.test(t)) {
        const m = bday.match(/(\d+) (\w+) (\d{4})/); const mm = m ? String(MONTHS.indexOf(m[2].toLowerCase()) + 1).padStart(2, '0') + m[1].padStart(2, '0') : '';
        if (t !== mm) bad(`${at}: birthday token ${t} isn't the brief's birthday (${mm})`);
      } else if (!brief.includes(t)) bad(`${at}: token "${t}" isn't in the brief, so no student could know it`);
    }
  }
  return fails;
}

if (process.argv.includes('--plant')) {
  const base = check(...Object.values(load(RULES_SRC, LISTS_SRC))); if (base.length) { console.log('the real data fails first: fix that'); process.exit(2); }
  const L0 = (f) => { const { R, LISTS } = load(RULES_SRC, LISTS_SRC); f(LISTS, R); return check(R, LISTS); };
  const idx = (L, t) => L.types.indexOf(t);
  const PLANTS = {
    'a "too short" password made long': () => L0(Ls => { const L = Ls[0], i = idx(L, 'length'); L.passwords[i] += 'Zx9#'; }),
    'the same password twice': () => L0(Ls => { const L = Ls[2]; L.passwords[5] = L.passwords[6]; }),
    'a list missing its keyboard-pattern password': () => L0(Ls => { const L = Ls[3]; L.types[idx(L, 'pattern')] = 'strong'; }),
    'a previous password that never met the policy': () => L0(Ls => { Ls[4].history[0] = 'short1!A'; }),
    'a token the brief never mentions': () => L0(Ls => { Ls[5].tokens.push(['quixley', 'his favorite cafe, Quixley']); }),
    'a token that is a dictionary word': () => L0(Ls => { Ls[6].tokens.push(['summer', 'her favorite season']); }),
    'the rules missing the @-for-a swap': () => { const src = RULES_SRC.replace('"@": "a", ', ''); const { R, LISTS } = load(src, LISTS_SRC); return check(R, LISTS); },
    'an explanation saying the opposite': () => { const src = RULES_SRC.replace('return met ? "It does meet this: \\u201C" + ch + "\\u201D is a number."', 'return !met ? "It does meet this: \\u201C" + ch + "\\u201D is a number."'); const { R, LISTS } = load(src, LISTS_SRC); return check(R, LISTS); }
  };
  let missed = 0;
  for (const [name, f] of Object.entries(PLANTS)) { const r = f(); console.log(`${r.length ? 'CAUGHT' : 'MISSED'} ${name.padEnd(44)} ${(r[0] || '').slice(0, 100)}`); if (!r.length) missed++; }
  console.log(missed ? `${missed} plant(s) got through` : `all ${Object.keys(PLANTS).length} plants caught`); process.exit(missed ? 1 : 0);
} else {
  const { R, LISTS } = load(RULES_SRC, LISTS_SRC); const f = check(R, LISTS);
  for (const x of f) console.log('FAIL ' + x);
  console.log(`PASSWORD DATA FAILURES ${f.length}`); process.exit(f.length ? 1 : 0);
}
