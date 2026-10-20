# Slightly faster campus transition and smaller Events section

Normal-motion campus scroll travel is 584px instead of 640px, 56px (8.75%) shorter. The original film file, frames, scrub smoothing, canvas dimensions, slideshow, and pad tracking are unchanged. At 512px of scroll, displayed film time advances from 8.964s to about 9.95s: approximately one second ahead for the same scroll position. Because the animation is scroll-driven, wall-clock duration depends on the visitor's scroll speed. Reduced-motion height rules remain in effect.

Upcoming Events receives only a small outer-spacing and card-minimum-height adjustment. Image heights, text sizes, content, card widths and animation are unchanged. At 1366 × 650 the section shrinks from 471px to 451px; at 390 × 844 it shrinks from 549px to 533px. All other ordinary section heights are unchanged.

Verification in isolated headless Chrome covers desktop and mobile canvas dimensions, the shorter scroll range, fixed-scroll time comparison, intermediate film stages, exact blue-pad placement, complete event text/footer fit, event arrows, no page overflow, and reduced-motion poster behaviour. Maximum final pad error is below 1 CSS pixel on desktop and 0.31px on mobile. Screenshots were inspected; there are no browser exceptions. Lint, TypeScript, and the production build pass.

The only application-source change is a small scoped block appended to app/compact-scale-v27.css. Reports and screenshots are retained here.
