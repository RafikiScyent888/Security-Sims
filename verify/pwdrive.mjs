// pwdrive.mjs: drives Password Policy Enforcement in a browser, the way a student works it, and checks the program's rules:
//  - a check with wrong boxes: each wrong box turns red, explains why (true for that box), and stays red after it is fixed and checked
//    again, until the password is solved or started again; the strong-or-weak choice is graded too
//  - hints: none after 1-2 wrong checks, the first rung on the 3rd, the second on the 4th, the third from the 5th; unlimited tries
//  - a password is solved only when every box and the strong-or-weak choice are right; the whole of list 1 is solved through the page
//    (24 passwords, every box ticked from the rules), the map marks each one, the count goes up
//  - kept across a reload and a change of list; "Start this password again" clears one; the last password of the last list completes
//    the sim on the dashboard; on a phone nothing in the password runs wider than the screen
// node verify/pwdrive.mjs [--plant]   (--plant: 7 planted faults in a copy of the page, each must be caught)
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pw = await import('/opt/node22/lib/node_modules/playwright/index.mjs').catch(() => import('playwright')); const { chromium } = pw.default || pw;
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };

async function drive(root) {
  const fails = []; const bad = m => { if (fails.length < 25) fails.push(m); };
  const srv = http.createServer((q, r) => { const rel = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(root, rel), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(rel)] || 'application/octet-stream' }); r.end(e ? '' : b); }); }).listen(0);
  const URL = 'http://127.0.0.1:' + srv.address().port + '/password-policy.html';
  const B = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--headless=new', '--no-sandbox'] });
  const errors = [];
  try {
    const p = await (await B.newContext({ viewport: { width: 1400, height: 900 } })).newPage(); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(200);
    const L = await p.evaluate(() => { const L = window.__pw.lists[0], R = window.__pw.rules;
      return { id: L.id, pw: L.passwords, truth: L.passwords.map(x => R.evaluate(x, L)), strong: L.passwords.map(x => R.strong(x, L)), ids: R.RULES.map(r => r.id) }; });
    const box = id => p.locator(`#r-${id}`), rule = id => p.locator(`#r-${id}`).locator('xpath=ancestor::div[contains(@class,"rule")][1]');
    const hintLines = async () => (await p.locator('#work .hint').count()) ? (await p.locator('#work .hint').innerText()).split('\n').filter(Boolean).length : 0;
    const check = () => p.click('#checkBtn');
    async function setTruth(i) { for (const id of L.ids) { const want = L.truth[i][id]; if ((await box(id).isChecked()) !== want) await box(id).setChecked(want); } await p.check(L.strong[i] ? '#v-strong' : '#v-weak'); }

    // password 1: nothing ticked, no choice: every rule it meets is wrong, and the choice
    await check();
    const met = L.ids.filter(id => L.truth[0][id]);
    for (const id of L.ids) {
      const cls = await rule(id).getAttribute('class'), red = /ruled/.test(cls);
      if (red !== L.truth[0][id]) bad(`#1 ${id}: ${red ? 'red though it was right' : 'not red though it was wrong'}`);
      if (red && !/It does meet this/.test(await rule(id).innerText())) bad(`#1 ${id}: red without saying why`);
    }
    if (!/ruled/.test(await p.locator('fieldset.verdict').getAttribute('class'))) bad('#1: no strong-or-weak choice made, yet it isn\'t red');
    if (await hintLines()) bad('#1: a hint after 1 wrong check');
    // tick every met box but one, choose right: only that box is still wrong; the boxes fixed since stay red
    const left = met[0]; for (const id of met.slice(1)) await box(id).check(); await p.check(L.strong[0] ? '#v-strong' : '#v-weak');
    await check();
    if (await hintLines()) bad('#1: a hint after 2 wrong checks');
    for (const id of met.slice(1)) if (!/ruled/.test(await rule(id).getAttribute('class'))) bad(`#1 ${id}: fixed, but no longer red before the password is solved`);
    if (!/1 answer is wrong/.test(await p.locator('#work .msg').innerText())) bad(`#1: says "${await p.locator('#work .msg').innerText()}" with one box wrong`);
    await check(); if ((await hintLines()) !== 1) bad(`#1: ${await hintLines()} hint lines after 3 wrong checks (want 1)`);
    await check(); if ((await hintLines()) !== 2) bad(`#1: ${await hintLines()} hint lines after 4 wrong checks (want 2)`);
    await check(); if ((await hintLines()) !== 3) bad(`#1: ${await hintLines()} hint lines after 5 wrong checks (want 3)`);
    // a wrong tick the other way: a failing rule ticked
    const failsOn = L.ids.find(id => !L.truth[0][id]);
    if (failsOn) { await box(failsOn).check(); await check(); if (!/Not met/.test(await rule(failsOn).innerText())) bad(`#1 ${failsOn}: ticked though it fails, but no "Not met" reason`); }
    await setTruth(0); await check();
    if (!(await p.locator('#work .solved').count())) bad('#1: every box right and still not solved');
    if (!/done/.test(await p.locator('.map button').nth(0).getAttribute('class'))) bad('#1: the map doesn\'t mark it done');
    // the rest of list 1, straight through
    for (let i = 1; i < 24; i++) {
      await p.locator('.map button').nth(i).click(); await setTruth(i); await check();
      if (!(await p.locator('#work .solved').count())) { bad(`#${i + 1} "${L.pw[i]}": right answers, not solved`); break; }
      if (i === 10) {   // a reload keeps it all
        await p.reload(); await p.waitForTimeout(150);
        const done = await p.locator('.map button.done').count(); if (done !== 11) bad(`after a reload ${done} passwords are marked done (want 11)`);
      }
    }
    if (!/All 24 done/.test(await p.locator('#lists button').nth(0).innerText())) bad('list 1 isn\'t marked all done');
    // another list and back
    await p.locator('#lists button').nth(3).click(); await p.locator('#lists button').nth(0).click();
    if ((await p.locator('.map button.done').count()) !== 24) bad('list 1 lost its answers after changing lists');
    // start one again
    await p.locator('.map button').nth(4).click(); await p.click('text=Start this password again');
    if (await p.locator('#work .solved').count() || /done/.test(await p.locator('.map button').nth(4).getAttribute('class'))) bad('"Start this password again" didn\'t clear it');
    await setTruth(4); await check();
    // completion: every other password marked done in storage, the last one solved on the page
    await p.evaluate(() => { const s = window.__pw.state(), Ls = window.__pw.lists; Ls.forEach((l, li) => { s.lists[l.id] = s.lists[l.id] || {};
      l.passwords.forEach((_, k) => { if (!(li === 10 && k === 23)) s.lists[l.id][k] = { ticks: {}, verdict: null, ruled: [], last: [], att: 0, done: true }; }); });
      s.list = 10; s.pw[Ls[10].id] = 23; localStorage.setItem('secsims:password-policy:v1', JSON.stringify(s)); });
    await p.reload(); await p.waitForTimeout(150);
    const last = await p.evaluate(() => { const L = window.__pw.lists[10], R = window.__pw.rules, x = L.passwords[23]; return { truth: R.evaluate(x, L), strong: R.strong(x, L) }; });
    for (const id of L.ids) await box(id).setChecked(last.truth[id]); await p.check(last.strong ? '#v-strong' : '#v-weak'); await check();
    if (!(await p.locator('#allDone').isVisible())) bad('every list done, but the all-done panel isn\'t showing');
    const prog = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('simhub_progress_securitysims'))['password-policy'].status; } catch (e) { return null; } });
    if (prog !== 'completed') bad(`the dashboard has the sim as "${prog}"`);
    // a phone
    const ph = await (await B.newContext({ viewport: { width: 390, height: 844 } })).newPage(); await ph.goto(URL);
    for (const li of [3, 6]) {   // Tobias and Grace have the longest passwords
      await ph.locator('#lists button').nth(li).click();
      for (let i = 0; i < 24; i += 1) {
        await ph.locator('.map button').nth(i).click();
        const over = await ph.evaluate(() => { const r = document.querySelector('.pw').getBoundingClientRect(); return Math.round(r.right - document.documentElement.clientWidth); });
        if (over > 0) { bad(`on a phone list ${li + 1}'s password ${i + 1} runs ${over}px past the screen`); break; }
      }
    }
  } catch (err) { bad('the page could not be driven: ' + String(err.message).split('\n')[0]); }
  if (errors.length) bad('script errors: ' + errors.join(' | '));
  await B.close(); srv.close();
  return fails;
}

if (process.argv.includes('--plant')) {
  const page = fs.readFileSync(path.join(ROOT, 'password-policy.html'), 'utf8');
  const PLANTS = {
    'a fixed box no longer red': ['cls: "rule" + (st.done ? " right" : ruled ? " ruled" : "")', 'cls: "rule" + (st.done ? " right" : ruled && st.last.indexOf(r.id) >= 0 ? " ruled" : "")'],
    'hints from the 2nd wrong check': ['if (st.att >= 3) {', 'if (st.att >= 2) {'],
    'solved with one box wrong': ['if (!wrong.length) { st.done = true; st.last = []; }', 'if (wrong.length <= 1) { st.done = true; st.last = []; }'],
    'a red box with no reason': ['if (ruled && !st.done) div.appendChild(el("span", { cls: "why", text: R.explain(r.id, p, l) }));', ''],
    'strong or weak not graded': ['if (st.verdict !== (strong ? "strong" : "weak")) wrong.push("verdict");', ''],
    'nothing kept across a reload': ['function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }', 'function save() {}'],
    'no completed mark on the dashboard': ['if (finished && window.SimHub) SimHub.markComplete("password-policy");', '']
  };
  let missed = 0;
  for (const [name, [from, to]] of Object.entries(PLANTS)) {
    if (!page.includes(from)) { console.log(`STALE  ${name}: the plant changed nothing`); missed++; continue; }
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pwd-')); fs.cpSync(ROOT, tmp, { recursive: true, filter: s => !s.includes(`${path.sep}.git`) });
    fs.writeFileSync(path.join(tmp, 'password-policy.html'), page.replace(from, to));
    const f = await drive(tmp); fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`${f.length ? 'CAUGHT' : 'MISSED'} ${name.padEnd(38)} ${(f[0] || '').slice(0, 110)}`); if (!f.length) missed++;
  }
  console.log(missed ? `${missed} plant(s) got through` : `all ${Object.keys(PLANTS).length} plants caught`); process.exit(missed ? 1 : 0);
} else {
  const f = await drive(ROOT);
  for (const x of f) console.log('FAIL ' + x);
  console.log(`PASSWORD DRIVE FAILURES ${f.length}`); process.exit(f.length ? 1 : 0);
}
