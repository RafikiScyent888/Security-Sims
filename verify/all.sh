#!/bin/bash
# verify/all.sh: every check on every page, run from the repository root (needs Playwright and Chromium; not needed to run the site).
#   AAA on painted pixels as each page opens, desk and phone (aaa-detail), then after pressing every tab, button and card (aaa-click),
#   the program footer (footcheck), the Easier reading button and Back bar covering no words (covers), nothing wider than a phone
#   and no words pushed off the left edge (wide).
# Also drives VPC Architecture's Submit (vpcdrive). Exits non-zero if any page fails. Pages are listed in verify/pages.txt.
# The two December 2026 sims (Identify the Phishing Emails, Password Policy Enforcement) also get: every link and button focused and
#   hovered (aaa-focus), nothing fetched from outside the site (outside), their data (phishdata, pwdata), a student's whole run through
#   each page (phishdrive, pwdrive) and AAA in every coloured state the other sweeps never reach (simstates). Each has its plants
#   (node verify/<name>.mjs --plant); see CLAUDE.md.
cd "$(dirname "$0")/.." || exit 2
mapfile -t PS < verify/pages.txt; fail=0
for P in index.html "${PS[@]}"; do
  out=$(node verify/aaa-detail.mjs . "$P" both 2>&1); echo "$out" | grep "^== \| x "; echo "$out" | grep -q "^== .*: [1-9][0-9]* of" && fail=1
done
for P in "${PS[@]}"; do
  out=$(node verify/aaa-click.mjs . "$P" 2>&1); echo "$out" | grep "^== \| x "; echo "$out" | grep -q "; [1-9][0-9]* failing" && fail=1
done
node verify/footcheck.mjs . "${PS[@]}" | grep -v "^ok" ; node verify/footcheck.mjs . "${PS[@]}" | grep -q "FOOTER FAILURES 0" || fail=1
node verify/covers.mjs . index.html "${PS[@]}" | grep -v ": clear"; node verify/covers.mjs . index.html "${PS[@]}" | grep -q "COVERED 0" || fail=1
out=$(node verify/overlap.mjs . index.html "${PS[@]}"); echo "$out" | grep -v ": clear"; echo "$out" | grep -q "HIDDEN BY LAYOUT 0" || fail=1
out=$(node verify/wide.mjs . index.html "${PS[@]}"); echo "$out" | grep -v "+0px"; echo "$out" | grep -q "+[1-9]\|LEFT OF THE WINDOW" && fail=1
out=$(node verify/vpcdrive.mjs .); echo "$out" | grep -v "^ok"; echo "$out" | grep -q "VPC DRIVE FAILURES 0" || fail=1
for P in phishing-emails.html password-policy.html; do
  out=$(node verify/aaa-focus.mjs . "$P" 2>&1); echo "$out" | grep "^== \|:1 "; echo "$out" | grep -q "FOCUS FAILURES 0" || fail=1
done
out=$(node verify/outside.mjs . phishing-emails.html password-policy.html); echo "$out" | grep -v "^ok"; echo "$out" | grep -q "OUTSIDE FAILURES 0" || fail=1
for c in phishdata pwdata phishdrive pwdrive simstates; do out=$(node verify/$c.mjs 2>&1); st=$?; echo "$out" | tail -1; [ $st = 0 ] || { echo "$out" | grep "FAIL\| x " | head -8; echo "FAIL verify/$c.mjs (exit $st)"; fail=1; }; done
echo "ALL CHECKS: $([ $fail = 0 ] && echo PASS || echo FAIL)"; exit $fail
