# New prototype v44 — sharp portrait, recruiter orbit, more breathing room

Preview: http://localhost:3501/#welcome
Original remains http://localhost:3500/ .

## Changes
- The existing larger portrait keeps square, sharp edges; its CSS masks have been removed. No blur, fading, image retouching or new crop.
- Replaced six plain company names with 24 local SVG brand assets circling an unmarked elliptical path. Logos remain upright; a complete circuit takes 110 seconds. They pause on hover/focus, via the accessible Pause/Resume control, and when out of view. Reduced-motion displays all 24 in stationary positions.
- The recruiter network link and university credentials remain; no text or other content is covered by the orbit.
- New Academic Programs gains substantially taller images, a larger heading and more native spacing. Admissions gains a smaller spacing/list-height increase. No CSS scale or zoom.
- Original styles and components are untouched; additions are scoped to .v41-site-new.

## Sources
Recruiter affiliation references:
https://bitmesra.ac.in/Other-Department-Pages/content/1/183/11
https://bitmesra.ac.in/Visit-Other-Department/1/183

24 brands: Microsoft, Google, Amazon, Oracle, SAP, Samsung, Flipkart, Goldman Sachs, Infosys, Wipro, Tata, Hyundai, Caterpillar, John Deere, Siemens, Suzuki, HCL, Accenture, Salesforce, Visa, PayPal, Adobe, Atlassian, Walmart.
These are selected names from BIT's published recruiter network, not guarantees of current openings or formal partnerships.

SVG paths come from Simple Icons 13.21.0, with Microsoft from 11.15.0. The exact URL and display color for every shipped asset are recorded in data/recruiter-logos-v44.json. Their local fills follow brand colors. No runtime third-party image requests are required. fetch-logos.mjs and add-microsoft.mjs reproduce the downloads.

## Verification
ESLint, TypeScript, production build: passed.
Native separate headless Chrome tested widths 1534, 1366, 1024, 390 and 320. No desktop mouse, keyboard, clipboard, active browser, or WSL used.
- 24 distinct SVGs loaded at every width; image bounds remain inside their orbit.
- Motion changes positions, keeps logos upright, pauses/resumes correctly, stops offscreen, and becomes static under reduced motion.
- Portrait radius 0, mask none, filter none, opacity 1.
- No horizontal overflow or browser exceptions.
- Program section: 464 -> 671px at width1534; 452 -> 622px at width1366; 631 -> 807px on phone390.
- Admissions: 446 -> 516px desktop; 736 -> 805px on phone390.
- Link targets retained; all other section heights match Original at each width; existing number counters complete.
- Screenshots visually reviewed for desktop Welcome/Programs/Admissions and mobile orbit.
Verification JSON records per-viewport dimensions and all logo bounds.

Run node qa-v44/checks.mjs, then restart the existing Original/New production previews and run node qa-v44/verify.mjs.
