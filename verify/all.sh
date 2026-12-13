#!/bin/bash
# verify/all.sh: every check on every page, run from the repository root (needs Playwright and Chromium; not needed to run the site).
#   AAA on painted pixels as each page opens, desk and phone (aaa-detail), then after pressing every tab, button and card (aaa-click),
#   the program footer (footcheck), the Easier reading button and Back bar covering no words (covers), nothing wider than a phone
#   and no words pushed off the left edge (wide).
# Also drives VPC Architecture's Submit (vpcdrive). Exits non-zero if any page fails. Pages are listed in verify/pages.txt.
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
echo "ALL CHECKS: $([ $fail = 0 ] && echo PASS || echo FAIL)"; exit $fail
