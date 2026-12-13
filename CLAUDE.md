# Security+ Sims — project context

Read with `/root/.claude/CLAUDE.md`, which sets the rules and wins over this file: push to GitHub after each verified change,
AAA contrast on painted pixels, the royal palette, the program footer. Security+ is built from the V7 section of the owner's
objectives doc (SY0-701); the dashboard calls it "Security+ (SY0-701)", as every Security+ site does since 12 December 2026.

## What this is

A static dashboard (`index.html`) of 10 Security+ performance-based practice labs, each its own HTML page (Network Threat Analysis in
its own folder with its picture and answer key). `sim-common.js` draws the "Back to Dashboard" bar; `cwp-easier-reading.js` is the
program's Easier reading button (shared key `cwp-easier-reading`). `backlog/` holds a parked sim (talk it out before building).
GitHub Pages serves `main`.

## AAA contrast, footer, phone layouts and fixes (13 December 2026)

The owner, 13 December 2026: "Yes, start with Security Sims" (after CySA Sims, the accreditation fixes, sim collections first).

- **Contrast.** Every page has `<style id="aaa-contrast">` just before `</head>`; the dashboard takes the CySA+ Sims dashboard's block
  (the deep tile shades the owner approved on 31 October 2026). Feedback words deeper (`#0f4221` green, `#7f1111` red, both 7:1 on
  the pale grounds); buttons deeper under white lettering; the dark labs (Infection Analysis, SSH Keys) lighter words. Malware
  Identification's title was cyan-to-blue gradient lettering too light to read: now solid deep blue. A button that can't be pressed
  yet is solid silver with a dashed edge (SSH Keys), never faded.
- **Footer.** `<footer id="cwp-footer">` with the program's full wording at the end of every lab (`<style id="cwp-footer-style">`, its
  own navy band); the dashboard's own footer carries the same words. SSH Keys centres its panel in a flex row, so its body wraps
  (`flex-wrap:wrap`) to give the footer a line of its own; without that the footer pushed the panel 121px off the left edge.
- **Phones.** Firewall ACL's rule table scrolls in its own box; VPC Architecture's 750px diagram scrolls sideways in its area under
  860px (with room for the VPC and gateway boxes that sit outside it); SSH Keys runs top to bottom under 700px so the Easier reading
  button no longer floats over its title. Infection Analysis's network diagram keeps 820px and scrolls in its card under 900px
  (squeezed, the PCs hid each other), and goes one column up to 1340px.
- **Faults found and fixed:** VPC Architecture's Submit crashed when any slot was still empty (the "?" is a text node with no id), so
  no results ever showed; an empty slot now counts as wrong. Infection Analysis's PC boxes overlapped their neighbours by 8px even on a
  desk: now 118px wide. VPC's "Internet Gateway" label spilled out of its 40px box. The VPN modal's close cross sat half on the blue
  handle: it has its own deep blue patch. VPC's results window had its own light blue Close button in the markup.

Known, not changed: Physical Security and VPC Architecture are drag and drop, which not every phone supports.

## Checks: `verify/` (need Playwright and Chromium; not needed to run the site)

`verify/all.sh` runs them all over `verify/pages.txt` and the dashboard, and exits non-zero on any failure. The same tools as CySA+
Sims (see that repo's CLAUDE.md for how each works and was calibrated): `aaa-detail.mjs`, `aaa-click.mjs`, `footcheck.mjs` (4
plants), `covers.mjs`, `wide.mjs` (since 13 December 2026 also text pushed off the LEFT edge at desk and phone, which no scrollbar can
reach: calibrated on SSH Keys' footer fault), `csspairs.mjs`. Plus `vpcdrive.mjs`: VPC's Submit with every slot empty shows the
results (the page as it was crashes: caught), a correct board scores 9/9, one wrong slot 8/9 with that slot marked wrong.

- `overlap.mjs` (13 December 2026, from the Core 2 Sims pass): no words hidden by the page's own layout as it opens, desk and phone,
  the whole page a window at a time: a line drawn over by another part of the page in the normal flow, or running past the edge of a
  box that hides its overflow and doesn't scroll (scrolled-out lines and ellipses don't count; it hit-tests what is painted, so an
  overlay label that lets clicks through is not "hidden"). Calibrated on Core 2's live Email Analysis and Malware pages and two plants
  (see Core-2-Sims' CLAUDE.md). Every page here passes it.
- Since 13 December 2026 (found while doing Core 1 Sims): `aaa-detail.mjs` also skips text off the page and text covered by an opaque
  layer or a dimming backdrop (measuring the uncovered part of a partly covered line), counts a layer as a modal only for its part on
  screen (a closed side panel parked off screen took 90% of a phone and blanked the measurement), measures only a `<dialog>` opened with
  `showModal()`, and counts a line below the window as under a window-wide dimming backdrop unless it sits in a layer above it.
  `covers.mjs` also finds anything under the page's own layers pinned at the top (a sticky header, a fixed button) as the page opens.
  Each was calibrated with planted faults (see Core-1-Sims' CLAUDE.md). Every page here passed the new versions on 13 December 2026
  (all 11 pages, as they open and after every press).
