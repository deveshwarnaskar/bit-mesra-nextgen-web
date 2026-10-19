# Campus film and welcome counters

The post-slideshow scroll sequence now uses `public/media/cinematic/campus-blueprint-v15.mp4`, the exact user-supplied 10-second 1920×1080, 24 fps clip. SHA-256: `0aeff5be5b6fe779c98d0b2daf921cfe5cbe1267cc2f5c0a5f74ed575f9a04b4`. The former two-video crossfade is replaced by this single complete clip. The slideshow and 640px scroll allowance are retained.

The footage contains the pad artwork and labels. Transparent, named live buttons follow measured video-pixel pad rectangles in `data/campus-pad-track-v15.json`; positions are synchronized to displayed 24 fps frames and the actual contain/cover rectangle, including letterboxing. Hover, keyboard focus and touch open the existing pillar descriptions. The reduced-motion poster uses the new final frame.

WelcomeStats counts only the four welcome statistics from zero once when the group enters view: 71+, 50000+, 780 and 79. It preserves their labels and accessible final values; reduced motion displays the final values immediately. Animation frames update DOM refs without re-rendering the home page.

Validation: lint, TypeScript and production build passed (see qa-v15/checks.json). The isolated headless Chrome check in qa-v15/verify.mjs tests media replacement, in-flight and final-frame alignment against pixels decoded from the video, hover/Escape, keyboard focus, first-touch opening, popup bounds, once-only count progression, reduced motion and horizontal overflow. Viewports: 1440×1000, 1920×1080, 1920×950, 1024×900, 768×950, 390×844 and 320×760. Maximum measured pad-center error: 1.83 CSS px; no page exceptions. Evidence is in qa-v15/verification.json and the saved screenshots. It uses its own headless Chrome profile and does not access the interactive desktop browser.
