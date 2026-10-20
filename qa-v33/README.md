# Slightly faster slideshow-to-campus-to-main-page scroll

Changes only the normal-motion cinema scroll span in app/compact-scale-v27.css: 584px → 536px on desktop and phone. This is 48px / 8.2% less travel. The video's full duration, frames, scroll mapping, smoothing, stage canvas, pad tracking, recent soft aura, and all later sections are unchanged.

At 464px of scroll, the film reaches approximately 9.81s instead of 8.90s. The final campus frame arrives about 42px sooner; the following main page arrives 48px sooner.

Verification: node qa-v33/verify.mjs passes in isolated headless Chrome at 1366 × 650, 1024 × 768, and 390 × 844. Scroll span, stage geometry, unchanged later section heights, initial slideshow state, near-final video time, exact final pad alignment/click targets, Welcome alignment, zero horizontal overflow, no runtime errors, and reduced-motion layout are checked. Screenshots of slideshow, campus, and Welcome are retained and visually reviewed.

Existing stage minimum heights are 650px on desktop and 700px on phones. The checks account for those pre-existing canvas dimensions; no stage geometry was changed.
