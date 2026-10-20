# Blue section backgrounds, footer map, and pad aura

Programs and the footer reuse the stationary campus photograph established in v29. Admissions receives the earlier Programs navy and architectural line-art treatment on its former red side. Its white notice panel remains unchanged.

The footer adds the institute's Google Maps embed and reference navigation. Its desktop spacing is compacted so the full page is 4596px versus 4595px before this change at 1366 × 650. On a 390 × 844 viewport the new map/navigation add 189px.

Each pad receives an unfilled SVG outline with a 2.8s opacity pulse. The outlines follow the source film silhouettes frame by frame and update through refs alongside the existing control tracker. No icon, pad control position, building, film frame, or playback range is changed. Outlines cannot intercept pointer events, and pulsing is disabled under reduced motion.

## Sources

- Campus photograph: https://bitmesra.ac.in/defaultImages/default_header.png
- Map embed and footer reference: https://bitmesra.ac.in/
- Architectural line art: existing public/media/prototype/our-academic-bottom-bg.svg
- Outline source: existing public/media/cinematic/campus-blueprint-v15.mp4 (the same geometry as the current v23 film).

To regenerate outlines from the repository root with ffmpeg, Python, NumPy, and SciPy available: `python qa-v30/build-aura-paths.py`. The intermediate raw RGB file is disposable; only the resulting data/campus-pad-aura-v30.json is required by the site.

## Verification

- `node qa-v30/checks.mjs`: ESLint, TypeScript, production build pass.
- `node qa-v30/verify.mjs`: isolated headless Chrome at desktop and phone sizes, no desktop interaction.
- Existing section heights, white notice panel HTML/computed styles, film source, and Mission icon match the pre-change baseline.
- Controls remain aligned to the film's blue components within 3 CSS pixels at sampled scroll positions.
- Aura opacity changes from .25 to .75, pointer events remain disabled, and reduced motion disables animation.
- Map, footer links/accordions, fixed backgrounds, and horizontal overflow checks pass. No runtime exceptions.
- Saved screenshots visually reviewed for the map, backgrounds, pad edges, and phone layout.

The baseline's firstCardFooterHeight field records the first semantic card footer, not the site footer; it is not used for comparison. baseline.mjs has the corrected .nx-footer selector for future captures. Original baseline.json must be retained when re-running this change's comparisons.
