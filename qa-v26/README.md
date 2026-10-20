# Small Events and Happenings spacing refinement

Only the Upcoming Events and What's Happening at BIT Mesra sections receive this additional CSS adjustment. Their outer padding, heading-to-rail gap, card minimum heights, image-container heights, and bottom padding are slightly smaller. Card widths, font sizes, copy, colour palette, motion, and controls are unchanged. Images retain object-fit: cover; no page scaling or vertical transforms compress the content.

Measurements at 100% browser scale:

| Viewport | Events before / after | Happenings before / after |
| --- | --- | --- |
| 1366 × 650 | 566 / 520px | 566 / 520px |
| 1534 × 900 | 594 / 543px | 594 / 543px |
| 390 × 844 | 624 / 584px | 627 / 587px |

Headless browser verification confirms all other main section heights are unchanged, text matches the prior version, card text and footers fit, there is no document overflow, both rails scroll with their arrows, all three Happenings tabs work, and reduced-motion preferences are honoured. Desktop and mobile screenshots were inspected. Lint, TypeScript, and production build pass.

The source change is a scoped block appended to app/balanced-density-v25.css. Baseline and verification JSON plus screenshots are included here.
