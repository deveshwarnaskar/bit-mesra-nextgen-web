# Three-scroll campus transition

User reports the current transition takes about five scrolls and requests three. Reduce the normal-motion scrub span from 536px to 320px (40.3% less), calibrated to the user's reported wheel behavior. No wheel listener, scroll interception, artificial snap, video change, stage change, or content change is introduced.

Verification with three 108px wheel events from scrollY 0 in isolated headless Chrome:
- 1366 × 650: film progresses 1.84s → 6.17s → 9.995s.
- 1024 × 768: film progresses 1.84s → 6.16s → 9.995s.
- 390 × 844: film progresses 3.04s → 7.36s → 9.995s.

The final campus image is reached by the third wheel step. Actual physical wheel distance remains controlled by browser/device settings.

node qa-v34/verify.mjs passes. Also checks unchanged fullscreen stage dimensions, all following section heights, original video source, correct final pad alignment/click targets, slideshow state, Welcome alignment, no horizontal overflow, no runtime exceptions, and reduced-motion behavior.
