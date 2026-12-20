// simstates.mjs: AAA on painted pixels (aaa-detail's measure) in every coloured state of the two December 2026 sims, states no sweep of
// the page as it opens, or of a press, ever reaches: Identify the Phishing Emails with the headers open, spots flagged, found (green),
// fair (blue) and ruled out (red), the step-2 and step-3 hints at every rung, options ruled out and struck by the last rung, a solved
// email's lesson (phishing and real), the inbox chips; Password Policy Enforcement with red boxes and their reasons, a red strong-or-weak
// choice, every hint rung, a solved password, the map's tried and done squares. Each state at desk and phone width, Easier reading off
// and on. Prints each state's count and FAILURES n; exits 1 if any run is under the floor (7:1, 4.5:1 for large text).
// node verify/simstates.mjs [--plant]   (--plant: the red pick lightened to #d9534f must be caught)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
process.argv[1] = 'simstates-lib';
const { measure } = await import('./aaa-detail.mjs?lib');
const pw = await import('/opt/node22/lib/node_modules/playwright/index.mjs').catch(() => import('playwright')); const { chromium } = pw.default || pw;
const PLANT = process.argv.includes('--plant');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const rel = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(ROOT, rel), (e, b) => {
  let body = b; if (!e && PLANT && /phishing-emails\.html|password-policy\.html/.test(rel)) body = Buffer.from(String(b).replace('--red:#7f1111', '--red:#d9534f'));
  r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(rel)] || 'application/octet-stream' }); r.end(e ? '' : body); }); }).listen(0);
const BASE = 'http://127.0.0.1:' + srv.address().port + '/';
const B = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--headless=new', '--no-sandbox'] });
let fails = 0, states = 0; const seen = new Map();
async function take(p, label) {
  states++; await p.waitForTimeout(60); const m = await measure(p);
  for (const b of m.bad) { const k = `${b.sel} | ${b.fg} on ${b.bg}`; if (!seen.has(k)) { seen.set(k, 1); console.log(`  x ${b.ratio.toFixed(2)}:1  ${k}  "${b.text}"  [${label}]`); } }
  fails += m.bad.length; return m;
}

async function phishing(p, tag) {
  await p.goto(BASE + 'phishing-emails.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(150);
  const E = await p.evaluate(() => window.__phish.emails.map(e => { const m = window.__phish.spotsOf(e); const sp = {}; for (const k in m) sp[k] = m[k][0];
    return { id: e.id, kind: e.kind, sp, right: e.options.find(o => o[0])[1], wrong: e.options.filter(o => !o[0]).map(o => o[1]) }; }));
  await take(p, tag + ': opened');
  const e = E[0], step = n => p.locator('#reader section.step').nth(n - 1), spot = id => p.locator(`#reader .spot[data-spot="${id}"]`).first();
  await step(1).locator('button.choice', { hasText: "It's real" }).click(); await take(p, tag + ': a wrong step-1 pick');
  await step(1).locator('button.choice', { hasText: "It's phishing" }).click(); await p.click('.hdrbtn');
  const ids = Object.keys(e.sp), sign = ids.filter(k => e.sp[k] === 'sign'), ok = ids.filter(k => e.sp[k] === 'ok'), no = ids.filter(k => e.sp[k] === 'no' && k !== 'to');
  await spot(sign[0]).click(); await spot(no[0]).click(); await take(p, tag + ': spots flagged');
  await spot(ok[0]).click(); await p.locator('#reader button', { hasText: 'Check my flags' }).click(); await take(p, tag + ': found, fair and red spots');
  for (const k of no.slice(1, 5)) { await spot(k).click(); await p.locator('#reader button', { hasText: 'Check my flags' }).click(); }
  await take(p, tag + ': step-2 hints at every rung');
  for (const k of sign) if (!/found/.test(await spot(k).getAttribute('class'))) await spot(k).click();
  await p.locator('#reader button', { hasText: 'Check my flags' }).click();
  for (const w of e.wrong) await step(3).locator('button.choice', { hasText: w }).click().catch(() => {});
  await take(p, tag + ': step-3 options ruled out, the last rung');
  await step(3).locator('button.choice', { hasText: e.right }).click(); await take(p, tag + ': a solved phishing email');
  const r = E.find(x => x.kind === 'real'); await p.click(`.item[data-id="${r.id}"]`);
  await p.locator('#reader section.step').nth(0).locator('button.choice', { hasText: "It's real" }).click();
  await p.locator('#reader button', { hasText: 'There are no warning signs' }).click();
  await p.locator('#reader section.step').nth(2).locator('button.choice', { hasText: r.wrong[0] }).click();
  await p.locator('#reader section.step').nth(2).locator('button.choice', { hasText: r.right }).click(); await take(p, tag + ': a solved real email, chips');
  // a phishing email where "There are no warning signs" was wrongly pressed, and a struck option
  const e2 = E[2]; await p.click(`.item[data-id="${e2.id}"]`);
  await p.locator('#reader section.step').nth(0).locator('button.choice', { hasText: "It's phishing" }).click();
  await p.locator('#reader button', { hasText: 'There are no warning signs' }).click(); await take(p, tag + ': "no warning signs" ruled out');
}

async function password(p, tag) {
  await p.goto(BASE + 'password-policy.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(150);
  await take(p, tag + ': opened');
  await p.click('#checkBtn'); await take(p, tag + ': red boxes and their reasons, red strong-or-weak');
  await p.click('#checkBtn'); await p.click('#checkBtn'); await p.click('#checkBtn'); await p.click('#checkBtn'); await take(p, tag + ': every hint rung');
  const t = await p.evaluate(() => { const L = window.__pw.lists[0], R = window.__pw.rules, x = L.passwords[0]; return { e: R.evaluate(x, L), s: R.strong(x, L) }; });
  for (const id in t.e) await p.locator('#r-' + id).setChecked(t.e[id]); await p.check(t.s ? '#v-strong' : '#v-weak'); await p.click('#checkBtn');
  await p.locator('.map button').nth(1).click(); await p.click('#checkBtn'); await p.locator('.map button').nth(0).click();
  await take(p, tag + ': a solved password, tried and done squares');
  await p.locator('#lists button').nth(6).click(); await take(p, tag + ': another list (the longest passwords)');
}

for (const [w, h, name] of [[1400, 900, 'desk'], [390, 844, 'phone']]) for (const easier of [false, true]) {
  const ctx = await B.newContext({ viewport: { width: w, height: h } });
  if (easier) await ctx.addInitScript(() => { try { localStorage.setItem('cwp-easier-reading', '1'); } catch (e) {} });
  const p = await ctx.newPage(); const tag = name + (easier ? ' easier' : '');
  await phishing(p, 'phishing ' + tag); await password(p, 'password ' + tag);
  await ctx.close();
}
console.log(`${states} states measured; ${seen.size} failing kinds of run`);
console.log('STATE FAILURES ' + seen.size); await B.close(); srv.close(); process.exit(seen.size ? 1 : 0);
