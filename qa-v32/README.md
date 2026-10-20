# Calmer light motion and compact editorial sections

Only three stylesheet files change.

## Motion

- Pad waves: 4.2s instead of 2.2s, with a half-cycle offset of 2.1s.
- Maximum outward scale reduced from 1.18 × 1.65 to 1.075 × 1.28.
- Peak opacity reduced from .36 to .20, stroke from 12px to 6px, and edge blur increased from 1.5px to 2.5px.
- Every red/white flowing-light animation runs at 40% of its previous speed: default 18s → 45s; contour 22s → 55s; ribbons 16s → 40s; petals 20s → 50s; radial drift 13s → 32.5s; ribbon layer 24s → 60s.
- Colors, icons, structures, video, tracker, hover behavior, and reduced-motion behavior remain unchanged.

## Layout

Shortens Research, Upcoming Events, and What's Happening through section/card spacing and small image-height reductions. No font-size changes or scale transforms.

| Width | Research | Events | Happenings |
| --- | --- | --- | --- |
| 1366 | 458 → 443px | 451 → 429px | 471 → 439px |
| 1024 | 480 → 452px | 446 → 425px | 487 → 451px |
| 390 | 662 → 624px | 533 → 509px | 553 → 523px |

Every other section keeps its previous height.

## Verification

- node qa-v32/checks.mjs: lint, TypeScript, production build pass.
- node qa-v32/verify.mjs: isolated headless Chrome at 1366 × 650, 1024 × 768, and 390 × 844.
- No runtime exceptions or horizontal overflow.
- Target section text, notice HTML, film source, and Mission icon match the baseline.
- No card overflow, overlapping children, clipped paragraphs/headings, or clipped research details.
- Research rail, Research Areas tab, Events rail, Vlog tab, and Gallery tab remain functional.
- Pad tracking remains within 3 CSS pixels, aura scale/reach/opacity/duration verified, and light-layer durations verified.
- Reduced-motion behavior still disables decorative animations.
- Desktop and phone screenshots visually reviewed.
