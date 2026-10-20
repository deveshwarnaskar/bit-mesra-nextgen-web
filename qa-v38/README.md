# Slideshow guide placement

The robot is aligned with the actual Apply Now button, 10 px above its right edge, while the slideshow is visible. It uses existing corner docking as soon as the campus transition starts. The original robot assets, site content and section dimensions are preserved. Removed native widget title tooltips while keeping accessible labels. Sanctioned Grant is now ₹30 Cr+ with its existing count-up effect.

A ResizeObserver and one queued animation frame update the anchor after resizing and scrolling; all observers and listeners are cleaned up on unmount. The slideshow chat panel fits above the robot, or within the viewport on short screens. Fixed a pre-existing short-screen top-corner CSS specificity issue found during verification.

Run `node qa-v38/verify.mjs` with the development server at port 3500. It uses a separate native headless Chrome profile; no desktop keyboard, mouse, browser, clipboard or WSL interaction. Checks desktop 1534×750, 1366×650, phone 390×844 and short phone 390×460, exact button alignment and gap, tooltip absence, intro/transition/final positions, repeated corner dragging, popup bounds and final counter text. Verification report and screenshots are included.

`node qa-v38/checks.mjs`: targeted ESLint, TypeScript and production build all passed.
