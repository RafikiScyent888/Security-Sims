// phishdrive.mjs: drives Identify the Phishing Emails in a browser, the way a student works it, and checks the program's rules:
//  - step 1 and step 3: a wrong pick turns red and stays red (after more clicks, after the step is solved); steps 2 and 3 stay locked
//    until the step before is right; unlimited tries
//  - hints: none on tries 1-2, the first rung on the 3rd wrong try, the second on the 4th, the third from the 5th; no hint names the
//    right next step or quotes a warning sign
//  - step 2: a flagged non-sign turns red, stays red and explains why; the step isn't solved while any warning sign is missing; a real
//    email is solved by "There are no warning signs"; spots can be reached and flagged with the keyboard
//  - the whole inbox sorted (17 emails): kept across a reload part way, "Start this email again" clears one email, the dashboard marks
//    the sim completed; on a phone, choosing an email brings the reader into view
// node verify/phishdrive.mjs [--plant]   (--plant: 8 planted faults in a copy of the page, each must be caught)
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pw = await import('/opt/node22/lib/node_modules/playwright/index.mjs').catch(() => import('playwright')); const { chromium } = pw.default || pw;
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };

async function drive(root) {
  const fails = []; const bad = m => { if (fails.length < 25) fails.push(m); };
  const srv = http.createServer((q, r) => { const rel = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(root, rel), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(rel)] || 'application/octet-stream' }); r.end(e ? '' : b); }); }).listen(0);
  const URL = 'http://127.0.0.1:' + srv.address().port + '/phishing-emails.html';
  const B = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--headless=new', '--no-sandbox'] });
  const errors = [];
  try {
    const ctx = await B.newContext({ viewport: { width: 1400, height: 900 } });
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e))); p.on('dialog', d => d.accept());
    await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(200);
    const EM = await p.evaluate(() => window.__phish.emails.map(e => {
      const m = window.__phish.spotsOf(e); const sp = {}; for (const k in m) sp[k] = m[k][0];
      return { id: e.id, kind: e.kind, sp, right: e.options.find(o => o[0])[1], wrong: e.options.filter(o => !o[0]).map(o => o[1]),
               signTexts: e.body.flat().filter(s => s[0] === 'sign').map(s => s[1]) };
    }));
    if (EM.length !== 17) bad(`${EM.length} emails on the page`);
    const reader = () => p.locator('#reader');
    const step = n => reader().locator('section.step').nth(n - 1);
    const hintText = async n => (await step(n).locator('.hint').count()) ? await step(n).locator('.hint').innerText() : '';
    const spot = id => reader().locator(`.spot[data-spot="${id}"]`).first();

    for (let i = 0; i < EM.length; i++) {
      const e = EM[i], deep = i < 2;   // the first two emails get the full hint ladder in steps 2 and 3
      await p.click(`.item[data-id="${e.id}"]`);
      // locked steps
      if (!(await step(2).getAttribute('class')).includes('locked')) bad(`${e.id}: step 2 open before step 1 is right`);
      if (!(await step(3).getAttribute('class')).includes('locked')) bad(`${e.id}: step 3 open before step 2 is right`);
      if (await step(3).locator('button.choice').count()) bad(`${e.id}: step 3 open before step 2 is right (its options can be clicked)`);
      if (await step(2).locator('button').count()) bad(`${e.id}: step 2 open before step 1 is right (its buttons can be clicked)`);
      // step 1: wrong, then right; the wrong one stays red
      const wrongL = e.kind === 'phish' ? "It's real" : "It's phishing", rightL = e.kind === 'phish' ? "It's phishing" : "It's real";
      await step(1).locator('button.choice', { hasText: wrongL }).click();
      let wb = step(1).locator('button.choice', { hasText: wrongL });
      if (!/ruled/.test(await wb.getAttribute('class')) || !/ruled out/.test(await wb.innerText())) bad(`${e.id}: a wrong step-1 pick isn't red with its words`);
      await step(1).locator('button.choice', { hasText: rightL }).click();
      if (!(await step(1).getAttribute('class')).includes('solved')) bad(`${e.id}: step 1 not solved by "${rightL}"`);
      wb = step(1).locator('button.choice', { hasText: wrongL });
      if (!/ruled/.test(await wb.getAttribute('class'))) bad(`${e.id}: the wrong step-1 pick didn't stay red`);
      if ((await step(3).getAttribute('class')).includes('locked') === false || await step(3).locator('button.choice').count()) bad(`${e.id}: step 3 open before step 2 is right`);
      // step 2
      await reader().locator('.hdrbtn').click();
      const decoys = Object.keys(e.sp).filter(k => e.sp[k] === 'no' && k !== 'to');
      const signs = Object.keys(e.sp).filter(k => e.sp[k] === 'sign');
      const checkBtn = () => step(2).locator('button.btn', { hasText: 'Check my flags' });
      // a decoy flagged and checked: red, stays red, says why
      await spot(decoys[0]).click(); await checkBtn().click();
      if (!/ruled/.test(await spot(decoys[0]).getAttribute('class'))) bad(`${e.id}: a flagged non-sign (${decoys[0]}) isn't red`);
      if (!/Not a warning sign:/.test(await step(2).innerText())) bad(`${e.id}: no reason given for the red pick`);
      if (deep) {   // two more wrong checks, then one with a sign: the rungs appear on the 3rd, 4th and 5th wrong try
        if (await hintText(2)) bad(`${e.id}: a step-2 hint after 1 wrong try`);
        await spot(decoys[1]).click(); await checkBtn().click();
        if (await hintText(2)) bad(`${e.id}: a step-2 hint after 2 wrong tries`);
        await spot(decoys[2]).click(); await checkBtn().click();
        let h = await hintText(2); if (!/^Hint:/.test(h) || h.split('\n').filter(Boolean).length !== 1) bad(`${e.id}: no single first rung after 3 wrong tries (${h.slice(0, 60)})`);
        if (e.kind === 'phish') { await spot(signs[0]).click(); await checkBtn().click(); }
        else { await spot(decoys[3]).click(); await checkBtn().click(); }
        h = await hintText(2); if (h.split('\n').filter(Boolean).length !== 2) bad(`${e.id}: no second rung after 4 wrong tries`);
        await spot(decoys[e.kind === 'phish' ? 3 : 4]).click(); await checkBtn().click();
        h = await hintText(2); if (h.split('\n').filter(Boolean).length !== 3) bad(`${e.id}: no third rung after 5 wrong tries`);
        for (const t of e.signTexts) if (h.includes(t)) bad(`${e.id}: a step-2 hint quotes a warning sign`);
        if (!/ruled/.test(await spot(decoys[0]).getAttribute('class'))) bad(`${e.id}: the first red pick didn't stay red`);
      }
      if (e.kind === 'phish') {
        // all but one sign: not solved
        const todo = signs.filter(async () => true);
        for (const s of todo.slice(0, -1)) { const c = await spot(s).getAttribute('class'); if (!/found/.test(c)) await spot(s).click(); }
        await checkBtn().click();
        if ((await step(2).getAttribute('class')).includes('solved')) bad(`${e.id}: step 2 solved with a warning sign still missing`);
        if (!(await step(3).getAttribute('class')).includes('locked')) bad(`${e.id}: step 3 opened with a warning sign still missing`);
        // the keyboard: the last sign, reached and flagged with Enter
        const last = spot(signs[signs.length - 1]); await last.focus(); await p.keyboard.press('Enter');
        if ((await spot(signs[signs.length - 1]).getAttribute('aria-pressed')) !== 'true') bad(`${e.id}: Enter didn't flag a focused spot`);
        await checkBtn().click();
      } else {
        await step(2).locator('button.choice', { hasText: 'There are no warning signs' }).click();
      }
      if (!(await step(2).getAttribute('class')).includes('solved')) { bad(`${e.id}: step 2 not solved`); continue; }
      // step 3
      const opt = t => step(3).locator('button.choice', { hasText: t });
      const nWrong = deep ? 5 : 1;
      for (let k = 0; k < nWrong; k++) {
        await opt(e.wrong[k]).click();
        const cls = await opt(e.wrong[k]).getAttribute('class');
        if (!/ruled/.test(cls)) bad(`${e.id}: wrong next step "${e.wrong[k].slice(0, 30)}" isn't red`);
        const h = await hintText(3), lines = h.split('\n').filter(Boolean).length;
        const want = k + 1 >= 4 ? 2 : k + 1 >= 3 ? 1 : 0;
        if (deep && k + 1 <= 4 && lines !== want) bad(`${e.id}: ${lines} step-3 hint lines after ${k + 1} wrong (want ${want})`);
        if (h.includes(e.right)) bad(`${e.id}: a step-3 hint names the right next step`);
        if (deep && k + 1 === 5) {   // the last rung: every ruled-out option shows its reason, and the right one is never struck
          const ruled = step(3).locator('button.choice.ruled .why'); if ((await ruled.count()) !== 5) bad(`${e.id}: the last rung shows ${await ruled.count()} reasons, not 5`);
        }
        if (/struck/.test(await opt(e.right).getAttribute('class'))) bad(`${e.id}: the right next step was struck out`);
      }
      for (let k = 0; k < nWrong; k++) if (!/ruled/.test(await opt(e.wrong[k]).getAttribute('class'))) bad(`${e.id}: a wrong next step didn't stay red`);
      await opt(e.right).click();
      if (!(await step(3).getAttribute('class')).includes('solved')) bad(`${e.id}: step 3 not solved by the right next step`);
      if (!(await reader().locator('.lesson').count())) bad(`${e.id}: no lesson after sorting`);
      const chip = await p.locator(`.item[data-id="${e.id}"] .chip`).innerText();
      if (!chip.includes(e.kind === 'phish' ? 'phishing' : 'real')) bad(`${e.id}: the inbox says "${chip}"`);
      if (i === 5) {   // a reload part way keeps everything
        await p.reload(); await p.waitForTimeout(200);
        const c = await p.locator('#count').innerText(); if (c !== 'Sorted: 6 of 17') bad(`after a reload the count says "${c}"`);
      }
    }
    if (!(await p.locator('#doneAll').isVisible())) bad('the inbox-sorted panel isn\'t showing after 17');
    const prog = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('simhub_progress_securitysims'))['phishing-emails'].status; } catch (e) { return null; } });
    if (prog !== 'completed') bad(`the dashboard has the sim as "${prog}"`);
    // start one email again
    await p.click(`.item[data-id="${EM[0].id}"]`); await reader().locator('button', { hasText: 'Start this email again' }).click();
    if ((await p.locator(`.item[data-id="${EM[0].id}"] .chip`).innerText()) !== 'In progress') bad('"Start this email again" didn\'t clear it');
    if (!(await step(2).getAttribute('class')).includes('locked')) bad('after starting again, step 2 is open');
    // a phone: choosing an email brings the reader into view
    const ph = await (await B.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    await ph.goto(URL); await ph.click(`.item[data-id="${EM[8].id}"]`); await ph.waitForTimeout(300);
    const top = await ph.evaluate(() => document.getElementById('reader').getBoundingClientRect().top);
    if (top < -5 || top > 300) bad(`on a phone the reader is at ${Math.round(top)}px after choosing an email`);
  } catch (err) { bad('the page could not be driven: ' + String(err.message).split('\n')[0]); }
  if (errors.length) bad('script errors: ' + errors.join(' | '));
  await B.close(); srv.close();
  return fails;
}

if (process.argv.includes('--plant')) {
  const page = fs.readFileSync(path.join(ROOT, 'phishing-emails.html'), 'utf8');
  const PLANTS = {
    'a wrong step-1 pick not kept red': ['cls: "choice" + (isR ? " ruled" : "") + (right ? " right" : "")', 'cls: "choice" + (right ? " right" : "")'],
    'hints from the 2nd wrong try': ['if (att < 3) return null;', 'if (att < 2) return null;'],
    'step 2 solved with a sign missing': ['if (signs.length && !missing) s.s2.done = true;', 'if (signs.length && missing <= 1) s.s2.done = true;'],
    'the last rung strikes the right answer': ['var struck = rung3 && !o[0] && !isR && i !== keep;', 'var struck = rung3 && !isR && i !== keep;'],
    'no completed mark on the dashboard': ['if (all && window.SimHub) SimHub.markComplete("phishing-emails");', ''],
    'nothing kept across a reload': ['function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }', 'function save() {}'],
    'spots not reachable by keyboard': ['sp.setAttribute("tabindex", "0");', ''],
    'step 3 open early': ['if (!s.s2.done) s3.appendChild(el("p", { text: "This step opens when step 2 is right." }));\n    else {', 'if (false) {} else {']
  };
  let missed = 0;
  for (const [name, [from, to]] of Object.entries(PLANTS)) {
    if (!page.includes(from)) { console.log(`STALE  ${name}: the plant changed nothing`); missed++; continue; }
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phd-')); fs.cpSync(ROOT, tmp, { recursive: true, filter: s => !s.includes(`${path.sep}.git`) });
    fs.writeFileSync(path.join(tmp, 'phishing-emails.html'), page.replace(from, to));
    let f = await drive(tmp);
    if (name === 'step 3 open early') f = f.filter(x => /step 3 open/.test(x));
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`${f.length ? 'CAUGHT' : 'MISSED'} ${name.padEnd(40)} ${(f[0] || '').slice(0, 110)}`); if (!f.length) missed++;
  }
  console.log(missed ? `${missed} plant(s) got through` : `all ${Object.keys(PLANTS).length} plants caught`); process.exit(missed ? 1 : 0);
} else {
  const f = await drive(ROOT);
  for (const x of f) console.log('FAIL ' + x);
  console.log(`PHISH DRIVE FAILURES ${f.length}`); process.exit(f.length ? 1 : 0);
}
