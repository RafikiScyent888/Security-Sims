// vpcdrive.mjs SITE: VPC Architecture's Submit, driven: (1) with every slot empty the results still show (it used to crash);
// (2) a correct board scores 9/9; (3) one slot wrong scores 8/9 and that slot is marked wrong.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = process.argv[2] || ".";
const srv = http.createServer((q, r) => { const rel = decodeURIComponent(q.url.split('?')[0]).slice(1); fs.readFile(path.join(ROOT, rel), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': rel.endsWith('.html') ? 'text/html' : rel.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(e ? '' : b); }); }).listen(0);
const pw = await import('/opt/node22/lib/node_modules/playwright/index.mjs'); const { chromium } = pw.default || pw;
const B = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--headless=new', '--no-sandbox'] });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const open = async () => { const p = await B.newPage({ viewport: { width: 1400, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('http://127.0.0.1:' + srv.address().port + '/' + encodeURIComponent('VPC Architecture.html')); await p.waitForTimeout(300); return { p, errs }; };
const place = (p, plan, sel) => p.evaluate(({ plan, sel }) => { for (const [dz, comp] of Object.entries(plan)) { const t = document.getElementById(dz); const ev = { preventDefault() {}, target: t, dataTransfer: { getData: () => comp } }; drop(ev); }
  const s = document.getElementById('subnet-select'); s.value = sel; s.dispatchEvent(new Event('change', { bubbles: true })); }, { plan, sel });
const result = p => p.evaluate(() => { const m = document.getElementById('score-modal'); return { shown: !!m && getComputedStyle(m).display !== 'none', text: (document.getElementById('modal-content') || {}).innerText || '' }; });
{ const { p, errs } = await open(); await p.click('button:has-text("Submit")'); await p.waitForTimeout(200); const r = await result(p);
  ok(r.shown && /Final Score: \d\/9/.test(r.text) && !errs.length, `empty board: results shown (${(r.text.match(/Final Score: \d\/9/) || ['none'])[0]})${errs.length ? ', error: ' + errs[0] : ''}`); await p.close(); }
const full = { dz1: 'WAF', dz2: 'LB', dz3: 'LB', dz4: 'Autoscaling', dz5: 'Instance', dz6: 'Instance', dz7: 'Instance', dz8: 'Database' };
const ids = await (async () => { const { p } = await open(); const v = await p.evaluate(() => [...document.querySelectorAll('#legend-items .draggable')].map(d => d.id)); await p.close(); return v; })();
const idFor = k => ids.find(i => i.startsWith(k));
{ const { p, errs } = await open(); await place(p, Object.fromEntries(Object.entries(full).map(([d, k]) => [d, idFor(k)])), 'Private Subnet'); await p.click('button:has-text("Submit")'); await p.waitForTimeout(200); const r = await result(p);
  ok(/Final Score: 9\/9/.test(r.text) && !errs.length, `correct board: ${(r.text.match(/Final Score: \d\/9/) || ['no score'])[0]}`); await p.close(); }
{ const { p } = await open(); const wrong = { ...full, dz8: 'Instance' }; await place(p, Object.fromEntries(Object.entries(wrong).map(([d, k]) => [d, idFor(k)])), 'Private Subnet'); await p.click('button:has-text("Submit")'); await p.waitForTimeout(200); const r = await result(p);
  ok(/Final Score: 8\/9/.test(r.text) && /dz8: ❌/.test(r.text), `one wrong: ${(r.text.match(/Final Score: \d\/9/) || ['no score'])[0]}, dz8 marked wrong: ${/dz8: ❌/.test(r.text)}`); await p.close(); }
console.log(`VPC DRIVE FAILURES ${bad}`); await B.close(); srv.close();
