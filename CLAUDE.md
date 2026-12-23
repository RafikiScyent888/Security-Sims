# Security+ Sims — project context

Read with `/root/.claude/CLAUDE.md`, which sets the rules and wins over this file: push to GitHub after each verified change,
AAA contrast on painted pixels, the royal palette, the program footer. Security+ is built from the V7 section of the owner's
objectives doc (SY0-701); the dashboard calls it "Security+ (SY0-701)", as every Security+ site does since 12 December 2026.

## What this is

A static dashboard (`index.html`) of 12 Security+ performance-based practice labs, each its own HTML page (Network Threat Analysis in
its own folder with its picture and answer key). `sim-common.js` draws the "Back to Dashboard" bar; `cwp-easier-reading.js` is the
program's Easier reading button (shared key `cwp-easier-reading`). `backlog/` holds a parked sim (talk it out before building) and the
plan the two December 2026 sims were built to (`backlog/phishing-and-password-sims.md`).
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

## Identify the Phishing Emails and Password Policy Enforcement (20 December 2026)

The owner, 16 December 2026: two new sims "for the security exam of V7 that some students are seeing and they might carry over to V8",
talked through first (every decision is in `backlog/phishing-and-password-sims.md`), then "Build those two security sims now". Built
from the Security+ V7 section of the owner's objectives doc, read 20 December 2026 (threat vectors: message-based and social
engineering; malicious activity: password attacks; identity and access management; security awareness: phishing training, anomalous
behavior recognition, user guidance, reporting), and from CompTIA's public SY0-701 objectives for what the doc's summary doesn't name:
email security (SPF, DKIM, DMARC) and password best practices (length, complexity, reuse, expiration, age). Public sources searched
first: CompTIA, the FBI's IC3 notice on gift card business email compromise, police and vendor guidance, Microsoft's documentation of
the Authentication-Results header. No exam dump material, nothing copied from an exam. No 3D models (the owner). Both on the dashboard
(12 sims now).

**Identify the Phishing Emails** (`phishing-emails.html`, `data/phishing-emails.js`). The student is Jordan Avery, office coordinator
at Larkspur Freight Co., and the target. 17 emails: 11 gift card scams (a free webmail address, a typosquatted domain, a hyphenated
look-alike, a look-alike in another alphabet seen only as `xn--` in the headers, our exact address forged with SPF fail, no DKIM and
DMARC fail, a Reply-To to webmail, the CFO's real mailbox taken over (every check passes; the Reply-To and a sign-in from outside our
network give it away), HR on an outside domain with a link, the CEO's assistant impersonated, our domain as a label in front of someone
else's, a faked reply thread, webmail with SPF softfail) and 6 real ones (urgent but genuine, and HR mail sent for us by PeopleHub
with our DKIM key, whose Return-Path isn't ours). The brief carries every fact the emails turn on (our servers and network, DMARC at
`p=none`, PeopleHub, the purchasing rule, Diane's trip, how to report and verify). Every domain ends in `.example` and every IP is in
the documentation ranges, so nothing points at a real company.
- Three steps per email. **Step 1:** real or phishing. **Step 2:** click every warning sign in the summary, the full headers and the
  message (every line and sentence can be clicked, so clickability gives nothing away); a sign turns green, a fair point blue (allowed,
  not required: an SPF pass for a look-alike domain), a wrong pick red with its reason; a real email is solved by "There are no warning
  signs". **Step 3:** six next steps, one right, five near misses, each with its why.
- Unlimited tries. A wrong pick turns red, is marked three ways (colour, an inset rule or dashed edge, the words) and stays red until the
  step is solved or the email started again. Hints from the third wrong try: where to look, then the principle, then the field narrowed
  (step 2: how many signs are left in the summary, the headers and the message; step 3: every ruled-out option shows its reason). No
  rung says the answer. A solved email shows what gave it away. Kept in `secsims:phishing-emails:v1`; all 17 sorted marks the sim done.

**Password Policy Enforcement** (`password-policy.html`, `data/password-rules.js`, `data/password-lists.js`). Eleven lists of 24
passwords (six, plus the standing five), each list one Larkspur employee with a brief of personal details (partner, children, pets,
birthday, street, hometown), a minimum length that fits the account (12, 14 for Finance and HR, 15 for IT, 16 for a manager with admin
rights) and their last five passwords. Graded to CompTIA's objectives, not NIST's newer guidance (the owner). For each password the
student ticks every rule it meets (nine: length, the four character types, not a dictionary word or common password even with symbols
swapped in, no keyboard pattern or sequence, no personal information, not a previous password even with only its numbers changed) and
says strong or weak. A wrong box turns red, stays red until the password is solved or started again, and explains why (the owner).
Expiration and minimum age are on each policy and explained there (they set when a password changes, not which). Hints from the third
wrong check. Every list holds every type: four strong random passwords, a passphrase, one password failing each rule and nothing else,
and ten everyday weak ones. `data/password-rules.js` is the one set of rules for the page, the builder and the checks.
- `node tools/make-password-lists.mjs` makes `data/password-lists.js` again (fixed seeds: the same lists every time). It checks each
  password against the rules and remakes any that aren't exactly their type.

**Checks** (in `verify/all.sh`, each calibrated with planted faults):
- `phishdata.mjs` (9 plants): 17 emails, 11 and 6; six next steps with one right; every sign has its own why; every named spot exists;
  the fault is really in each email (a real one authenticates as ours from our servers and network; a phishing one shows something a
  student can find, and that spot is marked a sign or fair); no hint names the answer; the brief gives every fact the emails rely on.
- `phishdrive.mjs` (8 plants): the whole inbox in a browser: red stays red, steps locked until the one before is right (no clickable
  options inside a locked step: a plant drawing them there first got through and closed the gap), the hint rungs on the 3rd, 4th and
  5th wrong try, step 2 not solved with a sign missing, keyboard flagging, a reload part way, starting an email again, the dashboard's
  completed mark, the reader in view on a phone.
- `pwdata.mjs` (8 plants): every password is exactly its type under the rules; every list has every type; previous passwords met the
  policy; every personal token is in the brief, at least four characters and not itself a dictionary word; every explanation says "Not
  met" exactly when a rule fails. `pwdrive.mjs` (7 plants): list 1 solved through the page, red boxes kept red after fixing, the
  strong-or-weak choice graded, the rungs, a reload, changing lists, starting a password again, completion, phone width.
- `simstates.mjs` (plant: the red lightened, caught): AAA in 56 coloured states the other sweeps never reach, desk and phone, Easier
  reading off and on. Found and fixed: on a phone a long address in step 2's feedback ran past its card (now wraps), and a spot's
  outline drew onto the header label beside it (now a border inside the spot).
- Plus `aaa-focus.mjs` and `outside.mjs` (from the program's quick-wins pass) on the two pages.
- **`aaa-detail.mjs` corrected, 20 December 2026:** a full-page capture puts every scroll box back at its start (Chromium), so text in a
  scrolled box was measured against another picture's ground (the inbox scrolled to a focused email read 1.00:1 where nothing is wrong).
  It now puts the boxes back at their start before measuring. Calibrated: a faint date line planted in the inbox is still caught (2.06
  and 2.54:1), and every other page measures the same as before. Since 22 December 2026 all five sim repos carry the same copy (below).

## The checkers brought up to date (22 December 2026)

The owner: "Do the small fixes". `verify/aaa-detail.mjs`, `footcheck.mjs` and `overlap.mjs` are now the program's latest copies (the
ones the accreditation's last nine sites were gated with, 20 December 2026), the same in all five sim repos. What they add here:
- `aaa-detail.mjs` puts every scroll box back at its start before measuring (a full-page capture does that, so text in a scrolled
  box was measured against another picture's ground), scrolls with `behavior: 'instant'`, measures a layer pinned in the lower half
  of the window (a toast, a floating bar) in a capture of the window, where the student sees it, and trims a line covered along its
  top or bottom edge to the rows left showing.
- `footcheck.mjs` scrolls to the footer instantly, takes `--before=SELECTOR` and `--any-width`, and serves `.htm` pages.
- `overlap.mjs` skips screen-reader-only text (a 1px box clipped to nothing) and tests only the part of a line its scrolling boxes show.
Calibrated here: a page with a faint line planted in a scrolled box and a faint toast pinned low is caught; the full `verify/all.sh`
passes on a clean export.

**A line's corner under a floating window (23 December 2026).** `aaa-detail.mjs` probed a line for a covering layer only at its middle
and its two ends, so a floating window whose corner sat over a line's corner went unseen, and the window's edge was measured as the
line's ground (Core 2 Sims' Port Forwarding: "Select Encryption Type:" measured black on the results window's blue edge, 2.43:1, in
the runs where the shuffled answers made the window end over the label; a student sees the label's uncovered part, black on white).
It now finds every opaque layer over any part of a line, along its top, middle and bottom rows, and leaves those pixels out of the
sample. Calibrated: a dark line under a window's corner passes (the old checker raised the same false alarm) and a faint line there is
still caught; the faint line in a scrolled box and the faint toast are still caught.
