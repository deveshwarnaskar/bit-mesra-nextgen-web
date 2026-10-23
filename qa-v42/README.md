# New prototype: portrait and welcome pillars (v42)

Only the New prototype's Welcome section changes. Original remains at http://localhost:3500/; New is http://localhost:3501/#welcome.

The expanded welcome retains the existing introduction, Equipped for innovators, Know More links and all five animated statistics. Prof. Indranil Manna's original portrait sits beside the introduction. Our Vision, Our Mission and Our History appear below the statistics as open editorial columns with separate icons, fine rules and text links. Mobile stacks the columns. No accordion bars, blue pads or additional pillar buttons were introduced.

Mission previews its first two objectives; the existing /content/node-36 page retains all five. Vision and History reuse the full cached prototype text. The welcome uses the existing slow white/red flowing background. No other sections were redesigned.

## Sources
- Portrait: https://bitmesra.ac.in/UploadedDocuments/pratyush_869/images/Prof__I_Manna_1.jpg (original image, unedited, 1274 x 1200; downloaded 2026-10-23).
- Name/role: supplied screenshot and official Vice Chancellor page https://bitmesra.ac.in/Other-Department-Pages/content/1/403/592 .
- Pillar text: existing data/source-pages.json, node-14 / node-36 / node-35. extract-content.mjs reproduces the small New-only data file from that cache.

## Validation
- ESLint, TypeScript and production build passed; checks.json records exit codes.
- Native separate headless Chrome on Windows; no desktop mouse, keyboard, clipboard or active browser was used.
- Widths 1534, 1366, 1024, 390 and 320: no horizontal overflow; correct portrait proportions/loading; all three headings; two mission preview objectives; no pillar buttons; all statistics including INR30 Cr+ finish counting.
- Original retains its campus video, three pads, announcement bar and original welcome dimensions.
- All subsequent sections have identical heights and link targets between Original and New at each tested width.
- Mobile About/Equipped switch and reduced-motion visibility/counts pass.
- No browser runtime exceptions.
- Verification JSON and desktop/mobile screenshots are included. Full-section captures crop to the section boundary; viewport captures show actual page margins.
