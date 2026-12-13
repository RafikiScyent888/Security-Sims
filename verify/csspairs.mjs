// csspairs.mjs SITE PAGE [--all]: every style rule on the page that sets a text colour, measured against the background it is likely
// painted on: the rule's own background if it sets one, otherwise the nearest background any rule gives the same selector's ancestors is
// unknown, so it is measured against each light and dark ground the page itself uses (body, cards) and the WORST is reported.
// Catches the colours a first-view sweep never sees: feedback, hover, results, hidden panels. A candidate list to read, not proof:
// a rule flagged here may never sit on that ground. --all lists passing rules too.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [ROOT, PAGE, ALL] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const rel = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(ROOT, rel), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(rel)] || 'application/octet-stream' }); r.end(e ? '' : b); }); }).listen(0);
const pw = await import('/opt/node22/lib/node_modules/playwright/index.mjs'); const { chromium } = pw.default || pw;
const B = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--headless=new', '--no-sandbox'] });
const p = await B.newPage({ viewport: { width: 1400, height: 900 } });
await p.goto('http://127.0.0.1:' + srv.address().port + '/' + PAGE.split('/').map(encodeURIComponent).join('/')); await p.waitForTimeout(500);
const out = await p.evaluate(() => {
  const probe = document.createElement('i'); document.body.appendChild(probe);
  const rgb = v => { probe.style.color = ''; probe.style.color = v; if (!probe.style.color) return null; const m = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number); return m; };
  const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (fg, bg) => fg.length > 3 && fg[3] < 1 ? fg.slice(0, 3).map((v, k) => fg[3] * v + (1 - fg[3]) * bg[k]) : fg.slice(0, 3);
  const firstColour = v => { const m = (v || '').match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\b(white|black)\b/i); return m ? rgb(m[0]) : null; };
  const rules = []; const walk = (rs, media) => { for (const r of rs) { if (r.cssRules && !r.selectorText) { walk(r.cssRules, r.conditionText || media); continue; } if (!r.style) continue;
      const c = r.style.color, bgv = r.style.backgroundColor || r.style.background || r.style.backgroundImage;
      rules.push({ sel: r.selectorText, media, c: c ? rgb(c) : null, bg: bgv ? firstColour(bgv) : null, bgs: bgv || '' }); } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules, ''); } catch (e) {} }
  // later rules win: resolve each selector (each part of a selector list) to the colour and background its LAST rule sets, in source
  // order, so an override block (an "AAA contrast" block at the end) replaces what it overrides instead of being listed beside it
  const eff = new Map(); for (const r of rules) { if (!r.sel) continue; for (const part of r.sel.split(',').map(t => t.trim())) { const k = part + (r.media ? ' @' + r.media : '');
      const e = eff.get(k) || { sel: part, media: r.media, c: null, bg: null }; if (r.c) e.c = r.c; if (r.bg) e.bg = r.bg; eff.delete(k); eff.set(k, e); } }
  const parts = [...eff.values()];
  const grounds = []; const seen = new Set(); for (const r of parts) if (!/cwpEasier|simhub/.test(r.sel) && r.bg && (r.bg.length < 4 || r.bg[3] === 1)) { const k = r.bg.slice(0, 3).join(); if (!seen.has(k)) { seen.add(k); grounds.push(r.bg.slice(0, 3)); } }
  const bodyBg = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g).map(Number);
  if (!(bodyBg.length > 3 && bodyBg[3] === 0)) grounds.push(bodyBg.slice(0, 3)); grounds.push([255, 255, 255]);
  const res = [];
  // a hover or state rule that sets only a background keeps the text colour of its base selector
  const base = sel => (sel || '').replace(/:(hover|focus|focus-visible|active|disabled|checked)\b/g, '').trim();
  const find = sel => parts.find(x => x.sel === sel && !x.media);
  for (const r of parts) if (!r.c && r.bg) { const src = find(base(r.sel)); if (src && src.c) { r.c = src.c; r.inherited = src.sel; } }
  // a descendant selector with no background of its own sits on its ancestor selector's background, if that one sets one
  const ancestorBg = sel => { let t = base(sel); while (t.includes(' ')) { t = t.slice(0, t.lastIndexOf(' ')).replace(/[>+~]\s*$/, '').trim(); const a = find(t); if (a && a.bg && (a.bg.length < 4 || a.bg[3] === 1)) return a.bg.slice(0, 3); } return null; };
  for (const r of parts) { if (!r.c) continue;
    const anc = ancestorBg(r.sel);
    if (r.bg && (r.bg.length < 4 || r.bg[3] > 0.5)) { const bg = r.bg.slice(0, 3); res.push({ sel: r.sel + (r.inherited ? ' (text from ' + r.inherited + ')' : ''), media: r.media, fg: r.c, bg, worst: ratio(over(r.c, bg), bg), own: true }); continue; }
    if (anc) { const bg = r.bg ? over(r.bg, anc) : anc; res.push({ sel: r.sel + (r.inherited ? ' (text from ' + r.inherited + ')' : ''), media: r.media, fg: r.c, bg, worst: ratio(over(r.c, bg), bg), own: true, anc: true }); continue; }
    // no background known: the worst light ground if the text is dark, the worst dark ground if the text is light
    const dark = lum(r.c.slice(0, 3)) < 0.3; const cands = grounds.filter(g => dark ? lum(g) > 0.3 : lum(g) <= 0.3);
    if (!cands.length) continue; let w = 99, wg = null; for (const g of cands) { const x = ratio(over(r.c, g), g); if (x < w) { w = x; wg = g; } }
    res.push({ sel: r.sel, media: r.media, fg: r.c, bg: wg, worst: w, own: false }); }
  probe.remove(); return res; });
const hex = a => '#' + a.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('') + (a.length > 3 && a[3] < 1 ? ' a' + (+a[3]).toFixed(2) : '');
const bad = out.filter(r => ALL === '--all' || r.worst < 7).sort((a, b) => a.worst - b.worst);
console.log(`== ${PAGE}: ${out.filter(r => r.worst < 7).length} of ${out.length} colour rules under 7:1 (own ground = the rule's own background; else the worst ground the page uses)`);
for (const r of bad) console.log(`  ${r.worst.toFixed(2)}:1  ${r.sel}${r.media ? ' @' + r.media : ''} | ${hex(r.fg)} on ${hex(r.bg)}${r.own ? (r.anc ? ' (its ancestor\'s ground)' : '') : ' (page ground)'}`);
await B.close(); srv.close();
