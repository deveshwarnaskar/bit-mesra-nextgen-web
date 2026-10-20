# Balanced vertical density

This change reduces vertical spacing and oversized presentation elements using natural CSS dimensions. There is no page zoom, vertical scale, or fixed-height cropping of section content. Copy, colours, links, notices, video, slide order, and motion behaviours are retained.

The final stylesheet adjusts section padding with viewport height, heading sizes, image containers with existing object-fit behaviour, card minimum heights, and internal gaps. On mobile, the same treatment preserves readable copy, swipeable rails, and the welcome switch. The header and full-screen campus film geometry are unchanged.

## Measurements

Measured at 100% browser scale with an isolated headless Chrome process. `baseline.json` records v24 before the changes; `verification.json` records the result.

| Viewport | Before document height | After | Reduction |
| --- | ---: | ---: | ---: |
| 1366 × 650 | 6207 | 5195 | 1012px (16.3%) |
| 1534 × 700 | 6273 | 5256 | 1017px (16.2%) |
| 1534 × 900 | 6473 | 5568 | 905px (14.0%) |
| 390 × 844 | 7508 | 6619 | 889px (11.8%) |

At all four viewports, every default main topic after the campus film fits within the viewport below the sticky header. For example, at 1366 × 650, the available height is 568px; Research is 556.78px and Events/Happenings are 566.36px. The film remains an intentional full-screen scroll scene.

## Verification

Screenshots cover welcome, admissions, academic programmes, sponsored research, research areas, campus postcards, events, and happenings on laptop and mobile. The measured card footers remain inside their cards. Research arrows and tabs, events arrows, happenings tabs, and campus selectors pass browser assertions at all four viewports. A 320px check reports no horizontal page overflow. Reduced-motion behaviour passes and there are no browser exceptions.

Lint, TypeScript, and the production build pass. The change is limited to `app/balanced-density-v25.css` and its import in `app/layout.tsx`; `qa-v25` contains review evidence.
