// make-password-lists.mjs: builds data/password-lists.js, the eleven lists of 24 passwords for Password Policy Enforcement (six, plus
// the program's standing five more: the owner, 16 December 2026). Each list is one Larkspur Freight employee: their brief (the personal
// details a guessable password is built from), their policy's minimum length, their last five passwords.
// Every list has every type: strong random passwords, a passphrase, one password failing each of the nine rules and nothing else, and
// ten everyday weak ones failing several. Each password is checked with data/password-rules.js (the page's own rules) and must come
// out exactly as its type says, or it is made again. Same seed, same lists: node tools/make-password-lists.mjs
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'password-rules.js'), 'utf8'), ctx);
const R = ctx.window.PWRULES, IDS = R.RULES.map(r => r.id);

// letters that can't be mistaken for numbers: no I, l, O (o stays: it reads as a letter beside the slashed-looking digits)
const UP = 'ABCDEFGHJKMNPQRSTUVWXYZ', LO = 'abcdefghijkmnpqrstuvwxyz', DG = '23456789', SP = '!#$%&*?@+=';
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* people: details shown in the brief, and the tokens a password must not contain (each with why) */
const PEOPLE = [
  { id: 'selena', name: 'Selena Delgado', first: 'Selena', role: 'Dispatcher, Operations', minLength: 12, why: 'a standard account',
    details: [['Partner', 'Rafael'], ['Son', 'Mateo, 8'], ['Dog', 'Zuko, a beagle'], ['Birthday', '14 March 1991'], ['Home', '214 Calloway Street'], ['Hometown', 'Beckford']],
    tokens: [['selena', "her first name, Selena"], ['delgado', "her last name, Delgado"], ['rafael', "her partner, Rafael"], ['mateo', "her son, Mateo"], ['zuko', "her dog, Zuko"],
             ['calloway', "her street, Calloway Street"], ['beckford', "her hometown, Beckford"], ['1991', "her birth year, 1991"], ['0314', "her birthday, 14 March (03 14)"], ['larkspur', "the company she works for"]] },
  { id: 'kofi', name: 'Kofi Mensah', first: 'Kofi', role: 'Warehouse Supervisor', minLength: 12, why: 'a standard account',
    details: [['Partner', 'Abena'], ['Children', 'Kwame, 12, and Efua, 9'], ['Cat', 'Nala'], ['Birthday', '2 November 1985'], ['Home', '77 Wexley Road'], ['Hometown', 'Kumasi']],
    tokens: [['kofi', "his first name, Kofi"], ['mensah', "his last name, Mensah"], ['abena', "his partner, Abena"], ['kwame', "his son, Kwame"], ['efua', "his daughter, Efua"], ['nala', "his cat, Nala"],
             ['wexley', "his street, Wexley Road"], ['kumasi', "his hometown, Kumasi"], ['1985', "his birth year, 1985"], ['1102', "his birthday, 2 November (11 02)"], ['larkspur', "the company he works for"]] },
  { id: 'hannah', name: 'Hannah Lindqvist', first: 'Hannah', role: 'Accounts Payable Clerk, Finance', minLength: 14, why: 'a Finance account, which pays the company\'s bills',
    details: [['Partner', 'Erik'], ['Daughter', 'Freya, 15'], ['Rabbit', 'Bixby'], ['Birthday', '22 July 1979'], ['Home', '9 Harrowgate Lane'], ['Hometown', 'Uppsala']],
    tokens: [['hannah', "her first name, Hannah"], ['lindqvist', "her last name, Lindqvist"], ['erik', "her partner, Erik"], ['freya', "her daughter, Freya"], ['bixby', "her rabbit, Bixby"],
             ['harrowgate', "her street, Harrowgate Lane"], ['uppsala', "her hometown, Uppsala"], ['1979', "her birth year, 1979"], ['0722', "her birthday, 22 July (07 22)"], ['larkspur', "the company she works for"]] },
  { id: 'tobias', name: 'Tobias Reed', first: 'Tobias', role: 'Help Desk Technician, IT', minLength: 15, why: 'an IT account, with administrator rights',
    details: [['Partner', 'Jules'], ['Parrot', 'Rumi'], ['Birthday', '9 January 1996'], ['Home', '31 Fenwick Avenue'], ['Hometown', 'Marlow'], ['Online gamer name', 'Ironfall']],
    tokens: [['tobias', "his first name, Tobias"], ['reed', "his last name, Reed"], ['jules', "his partner, Jules"], ['rumi', "his parrot, Rumi"], ['fenwick', "his street, Fenwick Avenue"],
             ['marlow', "his hometown, Marlow"], ['ironfall', "his online gamer name, Ironfall"], ['1996', "his birth year, 1996"], ['0109', "his birthday, 9 January (01 09)"], ['larkspur', "the company he works for"]] },
  { id: 'priyanka', name: 'Priyanka Shah', first: 'Priyanka', role: 'HR Coordinator, Human Resources', minLength: 14, why: 'an HR account, with staff records',
    details: [['Partner', 'Devan'], ['Children', 'Anaya, 6, and Rohan, 4'], ['Dog', 'Biko'], ['Birthday', '30 August 1988'], ['Home', '12 Marston Court'], ['Hometown', 'Pune']],
    tokens: [['priyanka', "her first name, Priyanka"], ['shah', "her last name, Shah"], ['devan', "her partner, Devan"], ['anaya', "her daughter, Anaya"], ['rohan', "her son, Rohan"], ['biko', "her dog, Biko"],
             ['marston', "her street, Marston Court"], ['pune', "her hometown, Pune"], ['1988', "her birth year, 1988"], ['0830', "her birthday, 30 August (08 30)"], ['larkspur', "the company she works for"]] },
  { id: 'luis', name: 'Luis Ortega', first: 'Luis', role: 'Fleet Mechanic, Maintenance', minLength: 12, why: 'a standard account',
    details: [['Partner', 'Marisol'], ['Daughter', 'Sofia, 11'], ['Dog', 'Chispa'], ['Birthday', '17 April 1982'], ['Home', '480 Quillan Drive'], ['Hometown', 'Tucson']],
    tokens: [['luis', "his first name, Luis"], ['ortega', "his last name, Ortega"], ['marisol', "his partner, Marisol"], ['sofia', "his daughter, Sofia"], ['chispa', "his dog, Chispa"],
             ['quillan', "his street, Quillan Drive"], ['tucson', "his hometown, Tucson"], ['1982', "his birth year, 1982"], ['0417', "his birthday, 17 April (04 17)"], ['larkspur', "the company he works for"]] },
  { id: 'grace', name: "Grace O'Neill", first: 'Grace', role: 'Sales Manager', minLength: 16, why: 'a manager account with administrator rights to the sales system',
    details: [['Partner', 'Sean'], ['Children', 'Liam, 17, and Aoife, 14'], ['Dog', 'Fennick'], ['Birthday', '5 December 1975'], ['Home', '6 Ardmore Road'], ['Hometown', 'Galway']],
    tokens: [['grace', "her first name, Grace"], ['oneill', "her last name, O'Neill"], ['sean', "her partner, Sean"], ['liam', "her son, Liam"], ['aoife', "her daughter, Aoife"], ['fennick', "her dog, Fennick"],
             ['ardmore', "her street, Ardmore Road"], ['galway', "her hometown, Galway"], ['1975', "her birth year, 1975"], ['1205', "her birthday, 5 December (12 05)"], ['larkspur', "the company she works for"]] },
  { id: 'casey', name: 'Casey Whitaker', first: 'Casey', role: 'Receptionist, Front Office', minLength: 12, why: 'a standard account',
    details: [['Partner', 'Morgan'], ['Dog', 'Ozzie'], ['Birthday', '28 February 2000'], ['Home', '15 Pellham Way'], ['Hometown', 'Dunmore'], ['Favorite band', 'The Wrenfields']],
    tokens: [['casey', "their first name, Casey"], ['whitaker', "their last name, Whitaker"], ['morgan', "their partner, Morgan"], ['ozzie', "their dog, Ozzie"], ['pellham', "their street, Pellham Way"],
             ['dunmore', "their hometown, Dunmore"], ['wrenfield', "their favorite band, The Wrenfields"], ['2000', "their birth year, 2000"], ['0228', "their birthday, 28 February (02 28)"], ['larkspur', "the company they work for"]] },
  { id: 'noor', name: 'Noor Haddad', first: 'Noor', role: 'Logistics Analyst, Operations', minLength: 12, why: 'a standard account',
    details: [['Partner', 'Omar'], ['Son', 'Zayn, 3'], ['Cat', 'Simsim'], ['Birthday', '11 June 1993'], ['Home', '58 Corrigan Street'], ['Hometown', 'Amman']],
    tokens: [['noor', "her first name, Noor"], ['haddad', "her last name, Haddad"], ['omar', "her partner, Omar"], ['zayn', "her son, Zayn"], ['simsim', "her cat, Simsim"],
             ['corrigan', "her street, Corrigan Street"], ['amman', "her hometown, Amman"], ['1993', "her birth year, 1993"], ['0611', "her birthday, 11 June (06 11)"], ['larkspur', "the company she works for"]] },
  { id: 'ben', name: 'Ben Kowalski', first: 'Ben', role: 'Safety Officer', minLength: 12, why: 'a standard account',
    details: [['Full name', 'Benedikt Kowalski'], ['Partner', 'Joanna'], ['Children', 'Ella, 10, and Maksym, 7'], ['Dog', 'Brutus'], ['Birthday', '23 September 1980'], ['Home', '3 Halverson Road'], ['Hometown', 'Gdansk']],
    tokens: [['benedikt', "his full first name, Benedikt"], ['kowalski', "his last name, Kowalski"], ['joanna', "his partner, Joanna"], ['ella', "his daughter, Ella"], ['maksym', "his son, Maksym"],
             ['brutus', "his dog, Brutus"], ['halverson', "his street, Halverson Road"], ['gdansk', "his hometown, Gdansk"], ['1980', "his birth year, 1980"], ['0923', "his birthday, 23 September (09 23)"], ['larkspur', "the company he works for"]] },
  { id: 'meilin', name: 'Meilin Chen', first: 'Meilin', role: 'Payroll Specialist, Finance', minLength: 14, why: 'a Finance account, which runs payroll',
    details: [['Partner', 'Weijun'], ['Son', 'Ethan, 5'], ['Cat', 'Lulu'], ['Birthday', '8 August 1987'], ['Home', '22 Kinloch Street'], ['Hometown', 'Taichung']],
    tokens: [['meilin', "her first name, Meilin"], ['chen', "her last name, Chen"], ['weijun', "her partner, Weijun"], ['ethan', "her son, Ethan"], ['lulu', "her cat, Lulu"],
             ['kinloch', "her street, Kinloch Street"], ['taichung', "her hometown, Taichung"], ['1987', "her birth year, 1987"], ['0808', "her birthday, 8 August (08 08)"], ['larkspur', "the company she works for"]] }
];

const DICTWORDS = { 12: ['Sunshine', 'Football', 'Baseball', 'Princess', 'Computer', 'Security', 'Butterfly', 'Chocolate', 'Pineapple', 'Adventure', 'Snowflake'],
                    14: ['Basketball', 'Watermelon', 'Strawberry', 'Friendship', 'Motorcycle', 'Lighthouse', 'Playground', 'University', 'Summertime'],
                    15: ['Championship', 'Thunderstorm', 'Basketball', 'Lighthouse'], 16: ['Championship', 'Thunderstorm', 'Transportation'] };
const PHRASE = ['Copper', 'Lantern', 'Ridge', 'Orbit', 'Granite', 'Tulip', 'Harbor', 'Cobalt', 'Willow', 'Quarry', 'Saddle', 'Meadow', 'Ember', 'Pepper', 'Canyon', 'Velvet', 'Thistle', 'Marble'];
const RUNS = ['asdf', 'zxcv', 'hjkl', '1234', '9876', '6789', 'wxyz', 'abcd', '7777', 'qwer'];

function make(person, idx) {
  const rnd = rng(1000 + idx * 7919), pick = a => a[Math.floor(rnd() * a.length)], L = person.minLength;
  const ch = s => s[Math.floor(rnd() * s.length)];
  const list = { ...person, history: [] };
  // a random run of characters: every class given, no more than three letters in a row (so no word can hide inside)
  function randStr(len, classes) {
    for (;;) {
      let out = classes.map(c => ch(c));
      while (out.length < len) out.push(ch(classes.join('')));
      for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
      const s = out.join(''); if (/[A-Za-z]{4}/.test(s)) continue; return s;
    }
  }
  const ALL = [UP, LO, DG, SP];
  // the last five passwords: each met the policy when it was set
  while (list.history.length < 5) { const h = randStr(L + Math.floor(rnd() * 3), ALL); if (R.strong(h, { ...list, history: [] })) list.history.push(h); }
  const want = {
    strong: e => IDS.every(k => e[k]), phrase: e => IDS.every(k => e[k]), multi: e => IDS.filter(k => !e[k]).length >= 2,
  };
  for (const k of IDS) want[k] = e => IDS.every(j => j === k ? !e[j] : e[j]);
  const gen = {
    strong: () => randStr(L + 1 + Math.floor(rnd() * 4), ALL),
    phrase: () => { const w = []; while (w.length < 3) { const x = pick(PHRASE); if (!w.includes(x)) w.push(x); } const sep = pick(['-', '.', '-']);
                    return w.join(sep) + sep + ch(DG) + ch(DG) + ch(SP); },
    length: () => randStr(Math.max(8, L - 1 - Math.floor(rnd() * 3)), ALL),
    upper: () => randStr(L + Math.floor(rnd() * 3), [LO, DG, SP]),
    lower: () => randStr(L + Math.floor(rnd() * 3), [UP, DG, SP]),
    number: () => randStr(L + Math.floor(rnd() * 3), [UP, LO, SP]),
    special: () => randStr(L + Math.floor(rnd() * 3), [UP, LO, DG]),
    dict: () => { const w = pick(DICTWORDS[L] || DICTWORDS[12]); const sw = w.replace(/a/, '@').replace(/e(?=.)/, '3').replace(/s(?=.)/, '$');
                  let s = (rnd() < 0.5 ? sw : w.replace(/o/, '0')) + ch(SP); while (s.length < L) s += ch(DG); return s; },
    pattern: () => { const run = pick(RUNS); const a = randStr(3 + Math.floor(rnd() * 3), ALL), b = randStr(Math.max(4, L - run.length - a.length + Math.floor(rnd() * 2)), ALL);
                     return a + run + b; },
    personal: () => { const t = pick(list.tokens.filter(x => x[0] !== 'larkspur'))[0];
                      const tok = /^\d/.test(t) ? t : t[0].toUpperCase() + t.slice(1);
                      const rest = randStr(Math.max(5, L - tok.length + Math.floor(rnd() * 2)), ALL);
                      return rnd() < 0.5 ? tok + rest : rest + tok; },
    reuse: () => { const h = pick(list.history); const exact = idx % 4 === 0; if (exact) return h;
                   return h.replace(/[0-9]/g, d => { let n; do n = ch(DG); while (n === d); return n; }); },
    multi: (k) => {
      const T = list.tokens, tok = n => T.find(x => x[0] === n), cap = s => s[0].toUpperCase() + s.slice(1);
      const pet = T.find(x => / (dog|cat|rabbit|parrot)/.test(x[1]))[0], kid = (T.find(x => /(son|daughter)/.test(x[1])) || T.find(x => /partner/.test(x[1])))[0];
      const year = T.find(x => /birth year/.test(x[1]))[0], mmdd = T.find(x => /birthday/.test(x[1]))[0];
      const street = T.find(x => /street/.test(x[1]))[0], partner = T.find(x => /partner/.test(x[1]))[0];
      const pool = [cap(pet) + year, cap(kid) + '!', 'Larkspur' + (2024 + (idx % 3)), 'Password1', 'Welcome' + (2024 + (idx % 3)), 'Summer' + (2023 + (idx % 3)) + '!',
                    'Qwerty123!', '123456789', 'iloveyou2', cap(street) + mmdd, cap(partner) + cap(kid), 'Abc12345!', 'Football#1', pet + mmdd,
                    cap(pet) + '!' + cap(pet), 'Admin@123', 'P@ssw0rd', cap(year === '2000' ? kid : pet) + '2026', 'Letmein1!', cap(partner) + '#1'];
      return pool[k % pool.length];
    }
  };
  const order = ['strong', 'strong', 'strong', 'strong', 'phrase', ...IDS, ...Array(10).fill('multi')];
  const out = [], seen = new Set(); let m = 0;
  for (const type of order) {
    for (let tries = 0; ; tries++) {
      if (tries > 4000) throw new Error(`${person.id}: couldn't make a "${type}" password`);
      const p = type === 'multi' ? gen.multi(m + idx * 3 + tries) : gen[type]();
      if (seen.has(p)) continue;
      const e = R.evaluate(p, list);
      if (!want[type](e)) continue;
      if (type === 'phrase' && !/[A-Za-z]{3,}[-.][A-Za-z]{3,}[-.][A-Za-z]{3,}/.test(p)) continue;
      seen.add(p); out.push({ p, type }); if (type === 'multi') m++; break;
    }
  }
  // a fixed shuffle, so the types don't come in order
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return { id: person.id, name: person.name, first: person.first, role: person.role, minLength: L, why: person.why,
           details: person.details, tokens: person.tokens, history: list.history, passwords: out.map(x => x.p), types: out.map(x => x.type) };
}

const LISTS = PEOPLE.map(make);
const js = '/* Password Policy Enforcement: eleven lists of 24 passwords (made by tools/make-password-lists.mjs; do not edit by hand, run it again).\n' +
  '   Each list is one made-up Larkspur Freight employee. types[] says what each password was made to be; verify/pwdata.mjs checks every one\n' +
  '   against data/password-rules.js, the page\'s own rules. */\nwindow.PW_LISTS = ' + JSON.stringify(LISTS, null, 1).replace(/\n\s*/g, ' ') .replace(/\} \{ "id"/g, '},\n{ "id"') + ';\n';
fs.writeFileSync(path.join(ROOT, 'data', 'password-lists.js'), js);
for (const l of LISTS) console.log(l.id.padEnd(9), l.minLength, l.passwords.length, l.passwords.slice(0, 6).join('  '));
