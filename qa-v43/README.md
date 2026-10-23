# New Welcome: larger fading portrait and quiet university details (v43)

New preview: http://localhost:3501/#welcome . Original remains http://localhost:3500/ .

Portrait width is now 280px on desktop (previously 178), 250px on tablet and 170px on phones (previously 120). Every corner is square. Two intersecting CSS alpha gradients fade the outer image edges into the existing moving background; the photograph is unmodified and its face remains sharp (no blur filter). The caption is outside the mask.

The introduction now groups its existing About/Equipped content above a small recognition row and selected recruiter names. These details fill the introduction beside the portrait; no filled banner, carousel, new animation or event captions were added. Vision/Mission/History and animated statistics remain. All CSS remains under .v41-site-new.

## Verified information (2026-10-24)
- NAAC Grade A: official Cycle II certificate, CGPA 3.25, valid to 2027-11-21:
  https://conference.bitmesra.ac.in/ContentUploaded/iqac/files/NAAC_Certificate_Cycle-II.pdf
- Deemed to be University under Section 3, UGC Act 1956: existing introduction and official institutional site https://bitmesra.ac.in/ .
- NBA: programme-specific accreditation, linked to official status table, not a blanket institution-wide claim:
  https://bitmesra.ac.in/content/1/443
- NIRF: explicitly 2025, Engineering rank 51:
  https://bitmesra.ac.in/content/1/295
- Microsoft, Google, Amazon, Oracle, Tata Steel and Deloitte are listed in BIT's own Recruiters List. This is a selected historical recruiter network, not a promise of current openings or formal partnerships:
  https://bitmesra.ac.in/Other-Department-Pages/content/1/183/11

## Verification
ESLint, TypeScript and production build passed. Windows native headless Chrome checked widths 1534, 1366, 1100, 1024, 390 and 320. No desktop mouse/keyboard/clipboard or active browser was accessed.

All widths: zero page overflow; enlarged portrait in correct proportions; border radius 0; gradient mask present; filter none; four correct credential links; six company names; no new event text; all three editorial pillars and number counters retained. Mobile About/Equipped and reduced motion work. No runtime exceptions.

Original retains its original welcome, campus film, three pads and announcement. Subsequent sections on New and Original retain identical dimensions and link targets. JSON and screenshots record results. Full-section images crop to section boundary; viewport images retain actual page margins.

Run checks: node qa-v43/checks.mjs
Run background browser QA (both previews running): node qa-v43/verify.mjs
