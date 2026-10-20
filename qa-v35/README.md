# Campus fan clearance

The rotated outer postcard extended below the campus section and slightly beyond the right viewport edge.

CSS-only correction in campus-backdrop-v29.css:
- Desktop stage height 246px → 282px, adding 36px clearance.
- Tablet stage height 230px → 246px, adding 16px clearance.
- Reserve 36px on the stage's right at widths 761–1600px to keep the outer card inside the viewport.
- Phone dimensions, all other sections, photos, postcard animation, background, labels, and navigation are unchanged.

node qa-v35/verify.mjs passes across all six campus selections at widths 390, 1024, 1366, 1534, and 1920. Minimum lower-card clearance is 14px on desktop; all card edges remain at least 7.6px inside the right viewport edge. No horizontal overflow or runtime exceptions. Other section heights match the baseline. Before/after screenshots at the reference width were visually reviewed.
