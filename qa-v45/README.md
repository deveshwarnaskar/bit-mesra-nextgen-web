# New prototype v45 — horizontal logo chain and shorter sections

Preview: http://localhost:3501/#welcome
Original: http://localhost:3500/

Changes are confined to the recruiter presentation and native dimensions of New's Programs/Admissions.

- Replaced the elliptical orbit with a single horizontal chain matching the supplied reference. Two equal groups of the same 24 brands form a seamless right-to-left loop. The second group is hidden from accessibility and inert.
- Local SVGs load eagerly so entering logos are ready. The logo vector paths/colors are unchanged; SVG viewBoxes were fitted to the existing path bounds for consistent presentation in the row. Exact before/after viewBoxes are recorded in logo-viewboxes.json.
- Hover and Pause/Resume stop the chain. Offscreen animation pauses. Reduced-motion uses a static horizontally scrollable list, with duplicate group and motion control hidden.
- Portrait remains larger, sharp, square and unmasked. University credentials and all Welcome text remain.
- Program photographs are 270px maximum desktop / 170px phone, with modestly reduced heading/spacing. Admissions has a smaller spacing reduction. Existing colors, structures, links and other sections stay the same.

## Verification
ESLint, TypeScript, production build passed.
Five viewports: 1534,1366,1024,390,320.
24 unique logos plus one identical decorative loop copy; all loaded. Horizontal movement, single-row alignment, equal group widths, pause/resume, offscreen pause and reduced-motion checked. Visible logos and their positions match within 1px immediately before/after loop reset.
No page overflow or browser runtime exceptions.
All unaffected sections match Original in dimensions/link targets. Portrait mask remains none.

Dimensions at desktop1534:
Programs 671 -> 558px; photos338 -> 270px.
Admissions 516 -> 482px.
Phone390: Programs807 -> 707px, Admissions805 -> 771px; photos205 -> 170px.

Checks used a separate Windows native headless Chrome process, without desktop input, active-browser access or WSL. Screenshots visually inspected for the chain, Programs and mobile.

Run node qa-v45/checks.mjs, restart both production previews, then node qa-v45/verify.mjs.
Historical v44 QA corresponds to checkpoint45b7a9b; v45 verification is authoritative for the current design.
Logo origins/recruiter references remain in data/recruiter-logos-v44.json and qa-v44/README.md.
