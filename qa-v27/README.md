# Compact overall scale

A broader scale adjustment following the earlier spacing refinements. A final stylesheet reduces section padding, oversized headings, programme photos and labels, stat typography, research-stage height, and campus postcard size. Wider desktop screens display more research/gallery cards across; smaller screens retain readable card widths and body text. Body copy remains 12px on desktop and 13px in mobile story cards. No page zoom, scaleY, or image stretching is used. Images retain object-fit behaviour; the original content and colour palette are unchanged.

The campus film and slideshow remain unchanged. Campus-section overflow is contained so decorative rear postcards cannot spill into Events; the selected postcard and controls remain within the section.

## Measurements versus V26

| Viewport | Total before / after | Research before / after | Events before / after | Happenings before / after |
| --- | --- | --- | --- | --- |
| 1366 × 650 | 5103 / 4671px | 557 / 458px | 520 / 471px | 520 / 471px |
| 1534 × 900 | 5467 / 4966px | 577 / 467px | 543 / 488px | 543 / 488px |
| 390 × 844 | 6539 / 6195px | 721 / 662px | 584 / 549px | 587 / 553px |

All ordinary main sections are shorter; campus-film height is identical. At laptop size Research is 17.8% shorter and the two editorial rails are each 9.4% shorter than V26. Total document height falls another 8.5% there, retaining the intentional full-screen intro.

## Verification

Baseline confirms V26 CSS was loaded before measurement. Isolated headless Chrome checks the whole layout at laptop, desktop and phone sizes, plus overflow/card-fit checks at 320, 768 and 1920px. Card text and footers fit, both Research views are usable, Research title and copy do not overlap, arrows and all Happenings tabs work, campus selection changes correctly, and reduced motion is honoured. Counters complete to their original targets. Screenshots were visually inspected. No browser errors occurred.

Lint, TypeScript, and production build pass. The final campus overflow fix also passed a separate browser check and final production build with all 78 pages generated. Source changes are limited to app/compact-scale-v27.css and its import in app/layout.tsx.
