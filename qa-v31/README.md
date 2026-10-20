# Outward pad pulse and background restoration

Replaces v30's opacity-only edge glow with two soft, staggered waves. Each SVG use expands from scale(1,1) to scale(1.18,1.65) while fading over 2.2 seconds. The silhouette is still driven by the original film tracking data. The pad, icons, video, geometry, text, and control positions remain unchanged. Reduced motion removes the waves.

Removes the older button hover fill and rounded box-shadow that drew an unrelated rectangular boundary. Hover descriptions and keyboard focus indication remain functional.

Removes only the v30 Admissions and Academic Programs background overrides. Admissions returns to its original red/white split, and Programs returns to navy with architectural line art. The footer map/photo treatment and Our Campuses background remain unchanged.

## Checks

- node qa-v31/checks.mjs: lint, typecheck, production build pass.
- node qa-v31/verify.mjs: desktop 1366 × 650 and phone 390 × 844 pass, no runtime exceptions or horizontal overflow.
- Sampled wave matrices grow from 1.01667 × 1.05909 to 1.15576 × 1.56212 while opacity falls from .272727 to .0545455. The pad transform remains none.
- Headless mouse hover on all three pad centers opens the matching description and produces no button background, border, or box shadow.
- Section heights, white notice panel HTML/styles, video source, and Mission icon are equal to the original retained baseline.
- Original backgrounds, visible architectural trace, footer map/links, exact pad tracking, and reduced-motion behavior checked.
- Ripple phase screenshots, hover screenshots, and restored background screenshots visually reviewed.

baseline.json is copied from the pre-v30 baseline for unchanged sections, panel, and media comparison. It is not a v31 page-height baseline.
