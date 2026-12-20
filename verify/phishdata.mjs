// phishdata.mjs: the Identify the Phishing Emails inbox, checked as data (no browser). 17 emails (11 phishing, 6 real); each email's
// six next steps have exactly one right answer, each with its why; every warning sign has its own why; every spot the email names
// exists; a phishing email has at least three warning signs, one in the message itself; a real email has none.
// And the fault is really in each email: a real one authenticates as larkspurfreight.example from our own servers and network; a
// phishing one shows at least one thing a student can find (a From domain that isn't ours, a failed check, a Reply-To elsewhere, a
// sign-in from outside our network). No hint names the right next step. The brief carries every fact the emails rely on.
// node verify/phishdata.mjs [--plant]   (--plant: 8 planted faults, each must be caught)
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUR = 'larkspurfreight.example';

function loadEmails(src) { const ctx = { window: {} }; vm.runInNewContext(src, ctx); return ctx.window.PHISH_EMAILS; }

export function check(emails, page) {
  const fails = []; const bad = m => fails.push(m);
  if (!Array.isArray(emails)) return ['no PHISH_EMAILS'];
  const phish = emails.filter(e => e.kind === 'phish'), real = emails.filter(e => e.kind === 'real');
  if (emails.length !== 17 || phish.length !== 11 || real.length !== 6) bad(`${emails.length} emails, ${phish.length} phishing, ${real.length} real (want 17, 11, 6)`);
  const ids = new Set(), whens = new Set();
  for (const e of emails) {
    const at = e.id || '(no id)';
    if (ids.has(e.id)) bad(`${at}: duplicate id`); ids.add(e.id);
    if (whens.has(e.when)) bad(`${at}: two emails at ${e.when}`); whens.add(e.when);
    if (!['phish', 'real'].includes(e.kind)) bad(`${at}: kind ${e.kind}`);
    for (const k of ['fromName', 'fromAddr', 'to', 'subject', 'shown', 'lesson']) if (!e[k]) bad(`${at}: no ${k}`);
    // spots: header lines, the summary, the body
    const known = new Set(['from', 'to', 'subject', 'date']); const hdr = {};
    for (const h of e.headers) { if (hdr[h[0]] && !['from', 'to', 'subject', 'date'].includes(h[0])) bad(`${at}: header spot ${h[0]} twice`); hdr[h[0]] = h; known.add(h[0]); }
    for (const k of Object.keys(e.spots || {})) {
      if (!known.has(k)) bad(`${at}: spot "${k}" names nothing in the email`);
      const v = e.spots[k]; if (!Array.isArray(v) || !['sign', 'ok', 'no'].includes(v[0]) || !v[1] || v[1].length < 20) bad(`${at}: spot ${k} has no category or no why`);
    }
    const cats = {};
    for (const [k, v] of Object.entries(e.spots || {})) cats[k] = v[0];
    let bodySigns = 0;
    e.body.forEach((para, p) => para.forEach((s, i) => {
      if (!['sign', 'ok', 'no'].includes(s[0]) || !s[1]) bad(`${at}: body ${p}.${i} malformed`);
      if (s[0] !== 'no' && !(s[2] && s[2].length >= 20)) bad(`${at}: body ${p}.${i} (${s[0]}) has no why of its own`);
      cats['b' + p + '_' + i] = s[0]; if (s[0] === 'sign') bodySigns++;
    }));
    const signs = Object.values(cats).filter(c => c === 'sign').length, oks = Object.values(cats).filter(c => c === 'ok').length;
    if (e.kind === 'phish' && signs < 3) bad(`${at}: only ${signs} warning signs`);
    if (e.kind === 'phish' && !bodySigns) bad(`${at}: no warning sign in the message itself`);
    if (e.kind === 'real' && (signs || oks)) bad(`${at}: a real email with ${signs} signs and ${oks} fair points`);
    // six next steps, one right
    if (!Array.isArray(e.options) || e.options.length !== 6) bad(`${at}: ${e.options && e.options.length} next steps (want 6)`);
    else {
      const right = e.options.filter(o => o[0] === true).length; if (right !== 1) bad(`${at}: ${right} right next steps`);
      if (new Set(e.options.map(o => o[1])).size !== 6) bad(`${at}: two next steps with the same words`);
      for (const o of e.options) if (!o[1] || !o[2] || o[2].length < 20) bad(`${at}: a next step without its why`);
      const rt = (e.options.find(o => o[0]) || [])[1] || '';
      for (const h of (e.hint2 || [])) if (rt && h.includes(rt)) bad(`${at}: a hint names the right next step`);
    }
    // the fault, really in the parts generated
    const dom = e.fromAddr.split('@')[1] || '';
    const line = id => ((hdr[id] || [])[2] || '');
    const ip = (line('xip').match(/\[([\d.]+)\]/) || [])[1] || '';
    if (e.kind === 'real') {
      if (dom !== OUR) bad(`${at}: real, but From is @${dom}`);
      if (!/dmarc=pass/.test(line('dmarc')) || !line('dmarc').includes('header.from=' + OUR)) bad(`${at}: real, but DMARC doesn't pass for ${OUR}`);
      if (!line('dkim').includes('dkim=pass') || !line('dkim').includes('header.d=' + OUR)) bad(`${at}: real, but not DKIM-signed as ${OUR}`);
      if (hdr.replyTo) bad(`${at}: real, with a Reply-To`);
      if (ip && !ip.startsWith('198.51.100.')) bad(`${at}: real, sent from ${ip}, outside our network`);
      const rec = line('received'); if (!/mail-out[12]\.larkspurfreight\.example|mail\.peoplehub\.example/.test(rec)) bad(`${at}: real, from a server the brief doesn't name`);
    } else {
      const shows = [];
      if (dom !== OUR) shows.push('from');
      const AUTHBAD = /\b(spf|dkim|dmarc)=(fail|softfail|none)\b/;
      if (AUTHBAD.test(line('spf') + ' ' + line('dkim') + ' ' + line('dmarc'))) shows.push('auth');
      if (hdr.replyTo && !line('replyTo').includes('@' + OUR)) shows.push('replyTo');
      if (ip && !ip.startsWith('198.51.100.')) shows.push('xip');
      if (!shows.length) bad(`${at}: phishing, but nothing in the address or headers shows it`);
      for (const s of shows) {
        const spotId = s === 'auth' ? ['spf', 'dkim', 'dmarc'].find(k => AUTHBAD.test(line(k))) : s;
        const c = s === 'from' && cats.fromHdr ? cats.fromHdr : cats[spotId];
        if (!['sign', 'ok'].includes(c)) bad(`${at}: the ${s} fault is there but its spot (${spotId}) is marked "${c}"`);
      }
    }
  }
  const giftAsks = phish.filter(e => e.body.flat().some(s => /gift card/i.test(s[1]))).length;
  if (giftAsks < 10) bad(`only ${giftAsks} phishing emails ask for gift cards`);
  if (page != null) for (const fact of ['198.51.100.0/24', 'p=none', 'PeopleHub', 'benefits.larkspurfreight.example', 'Report Phishing', 'mail-out1', 'Denver', 'purchase order'])
    if (!page.includes(fact)) bad(`the brief doesn't give "${fact}", which the emails rely on`);
  return fails;
}

const SRC = fs.readFileSync(path.join(ROOT, 'data', 'phishing-emails.js'), 'utf8');
const PAGE = fs.readFileSync(path.join(ROOT, 'phishing-emails.html'), 'utf8');
if (process.argv.includes('--plant')) {
  const clone = () => loadEmails(SRC);
  const by = (es, id) => es.find(e => e.id === id);
  const PLANTS = {
    'two right next steps': es => { by(es, 'quickmail-favor').options[1][0] = true; },
    'a real email failing DMARC': es => { const e = by(es, 'priya-schedule'); e.headers.find(h => h[0] === 'dmarc')[2] = 'dmarc=fail action=none header.from=larkspurfreight.example'; },
    'a phishing email with nothing to find': es => { const e = by(es, 'typosquat-diane'); e.fromAddr = 'diane.okafor@larkspurfreight.example'; for (const h of e.headers) if (h[2]) h[2] = h[2].replace(/larkspurfrieght/g, 'larkspurfreight'); },
    'a warning sign without its why': es => { by(es, 'hyphen-replyto').body[1][1][2] = ''; },
    'a spot naming nothing': es => { by(es, 'hr-lookalike').spots.replyTo = ['sign', 'Replies would go somewhere else entirely, not to Thomas.']; },
    'a phishing email with two signs': es => { const e = by(es, 'spoof-available'); e.spots.received[0] = 'no'; e.spots.dkim[0] = 'no'; e.spots.dmarc[0] = 'no'; e.body[1][0][0] = 'no'; },
    'the auth fault marked not a sign': es => { by(es, 'before-boarding').spots.spf[0] = 'no'; },
    'a hint naming the answer': es => { const e = by(es, 'fake-thread'); e.hint2 = [e.hint2[0], 'Report it with Report Phishing; you never agreed to anything.']; }
  };
  let missed = 0;
  const base = check(loadEmails(SRC), PAGE).length; if (base) { console.log('the real data fails first: fix that'); process.exit(2); }
  for (const [name, f] of Object.entries(PLANTS)) { const es = clone(); f(es); const r = check(es, PAGE); console.log(`${r.length ? 'CAUGHT' : 'MISSED'} ${name.padEnd(36)} ${(r[0] || '').slice(0, 100)}`); if (!r.length) missed++; }
  const r = check(loadEmails(SRC), PAGE.replace('p=none', 'p=quarantine')); console.log(`${r.length ? 'CAUGHT' : 'MISSED'} ${'the brief missing p=none'.padEnd(36)} ${(r[0] || '').slice(0, 100)}`); if (!r.length) missed++;
  console.log(missed ? `${missed} plant(s) got through` : `all ${Object.keys(PLANTS).length + 1} plants caught`); process.exit(missed ? 1 : 0);
} else {
  const fails = check(loadEmails(SRC), PAGE);
  for (const f of fails) console.log('FAIL ' + f);
  console.log(`PHISH DATA FAILURES ${fails.length}`); process.exit(fails.length ? 1 : 0);
}
