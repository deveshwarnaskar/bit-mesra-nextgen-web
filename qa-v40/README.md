# Balanced section proportions and seamless campus photographs

Removed the campus mosaic gutters, white borders and corner rounding. All six square photographs meet edge to edge in two rows of three, with larger desktop frames and permanent campus names and links.

Academic Programs receives the largest increase in natural image height and spacing. Admissions receives a smaller increase in notice-panel spacing and visible list area, and Research a subtler increase in card height and padding. Campuses is enlarged to balance these sections. No scale or stretch transforms were introduced. Existing content, colors, imagery, section order and interactions are retained.

At 1366 px desktop width, section heights are Academic Programs 452 px (previously 310), Admissions 446 px (previously 368), Research 491 px (previously 443), Campuses 440 px (previously 356). Welcome, Events and Happenings dimensions are unchanged.

Verification uses separate native headless Chrome, with no desktop mouse/keyboard/browser/clipboard interaction. It checks widths 1534, 1366, 1024, 390 and 320 px, growth order, exact source-copy preservation, unchanged other sections, no horizontal overflow, six loaded square campus photos, zero gaps and borders, and both Research tab interactions. All checks passed. Screenshots and before/after reports are included. ESLint, TypeScript and production build passed.

During final verification the existing development server's HMR handshake failed and prevented page hydration. The project preview was restarted using its successful production build on port 3500. Interactive homepage hydration and Research tabs then passed. `node qa-v40/run-preview.mjs` starts that preview in the background if the port is free; do not run a second instance. Future source edits require a fresh build and preview restart, or a working development server.

Run `node qa-v40/verify.mjs` for the recorded browser checks and `node qa-v40/checks.mjs` for lint, typecheck and build. `before.json` is the preserved v39 baseline; do not overwrite it when checking v40.
