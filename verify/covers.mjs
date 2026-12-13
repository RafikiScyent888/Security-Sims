// covers.mjs SITE PAGE...: does a fixed layer the program adds (the Easier reading button, the "Back to Dashboard" bar) sit on top of any
// of the page's words? Desk (1400x900) and phone (390x844), Easier reading off and on, scrolled to the top. A word counts as covered when
// the point at the middle of its line box hits the layer instead of the word's own element. Also reports a page that scrolls sideways.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [ROOT, ...PAGES] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const rel = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(ROOT, rel), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(rel)] || 'application/octet-stream' }); r.end(e ? '' : b); }); }).listen(0);
const base = 'http://127.0.0.1:' + srv.address().port + '/';
const pw = await import('/opt/node22/lib/node_modules/playwright/index.mjs'); const { chromium } = pw.default || pw;
const B = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--headless=new', '--no-sandbox'] });
let total = 0;
for (const PAGE of PAGES) {
  const lines = [];
  for (const [tag, w, h] of [['desk', 1400, 900], ['phone', 390, 844]]) for (const easier of [false, true]) {
    const ctx = await B.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await ctx.addInitScript(on => { try { localStorage.setItem('cwp-easier-reading', on ? '1' : '0'); } catch (e) {} }, easier);
    const p = await ctx.newPage(); await p.goto(base + PAGE.split('/').map(encodeURIComponent).join('/'), { waitUntil: 'load' }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const layers = [...document.querySelectorAll('.cwp-easier-bar #cwpEasierBtn, #simhub-bar')];
      const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
      while ((t = w.nextNode())) { if (!t.textContent.trim()) continue; const el = t.parentElement; if (!el || el.closest('script,style,noscript,#simhub-bar,.cwp-easier-bar')) continue;
        if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        const rg = document.createRange(); rg.selectNodeContents(t);
        for (const b of rg.getClientRects()) { if (b.width < 2 || b.height < 2 || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
          for (const x of [b.left + 3, (b.left + b.right) / 2, b.right - 3]) { const hit = document.elementFromPoint(x, (b.top + b.bottom) / 2); if (!hit) continue;
            const L = layers.find(l => l.contains(hit) || hit.closest('.cwp-easier-bar') && l.id === 'cwpEasierBtn'); if (L) { out.push(`"${t.textContent.trim().slice(0, 40)}" under ${L.id}`); break; } } } }
      return { covered: [...new Set(out)], wide: document.documentElement.scrollWidth - innerWidth };
    });
    for (const c of r.covered) lines.push(`${tag}${easier ? ' easier' : ''}: ${c}`);
    if (r.wide > 1 && !easier) lines.push(`${tag}: scrolls sideways by ${r.wide}px`);
    await ctx.close();
  }
  total += lines.filter(l => !/sideways/.test(l)).length;
  console.log(`== ${PAGE}: ${lines.length ? lines.length + ' finding(s)' : 'clear'}`); for (const l of [...new Set(lines)]) console.log('   ' + l);
}
console.log(`COVERED ${total}`);
await B.close(); srv.close();
