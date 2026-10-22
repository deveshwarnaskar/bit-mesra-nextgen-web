# Our Campuses square frames

Replaced the stacked campus carousel with six directly linked square photo frames: Mesra, Patna and Jaipur in the first row; Deoghar, Noida and Kolkata in the second. Every name is permanently visible. Removed carousel state, observers and selector buttons. Existing campus destinations, photographs, Virtual Tour link and fixed blue photograph background are retained.

The grid fits the existing section: desktop section heights increase by 1 px (356 px at 1366 width, 357.5 px at 1534, 372 px at 1920); tablet 1024 increases by 1 px; phone 390 is about 52 px shorter. It stays three columns at all checked widths. Image zoom and small arrow movement on hover respect reduced motion. The 320 px layout has a scoped heading adjustment to prevent clipping.

Background-only native headless Chrome verification: 1920, 1534, 1366, 1024, 760, 390 and 320 px. Checked all six loaded photos, square bounds, two rows of three, persistent names, original destinations, keyboard navigation, hit targets, no horizontal overflow, no campus buttons and reduced-motion behavior. No desktop mouse, keyboard, browser or clipboard interaction.

Run `node qa-v39/verify.mjs` with the preview on port 3500. Report and screenshots are included. `node qa-v39/checks.mjs` runs targeted ESLint, TypeScript and production build; all passed.
