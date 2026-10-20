# Open Happenings rows, facilities link, compact event information

Blog, Vlog, and Gallery appear as three full-width rows, in that order, below the What's Happening heading. Each row reuses MotionGallery and the original card markup, photos, content, links, widths, and animations. Removes only the previous Happenings tab state and tab controls. Centered red category labels follow the supplied reference.

Adds a Know More link below Equipped for innovators using the existing Welcome link style. It opens the existing Student Life hub, which includes Campus facilities.

Upcoming Events gets a small information-area trim: minimum card height 252px on desktop / 272px on phones, minimum title space 48px, and reduced metadata/footer gaps. Images and font sizes are unchanged. Resulting Events section heights are 415px at 1366px, 411px at 1024px, and 495px at 390px, each 14px shorter than before.

The campus-card clearance fix is retained. Welcome and all other sections retain their prior heights.

## Validation

- node qa-v36/checks.mjs: ESLint, TypeScript, production build pass.
- node qa-v36/verify.mjs: isolated headless Chrome at 1366 × 650, 1024 × 768, and 390 × 844.
- Three openly rendered labelled regions; no Happenings tabs or tabpanels.
- Four original cards per category. All original Blog copy, Vlog/Gallery titles, and all twelve links match the source dataset.
- Original card widths restored: 315px at 1366px, 365px at 1024px, 299px on the 390px phone viewport.
- All three rails respond to their own next button and keyboard navigation.
- No clipped card text, vertical card overflow, horizontal page overflow, or runtime exceptions.
- Know More is visible inside its container on desktop and phone; its destination returns HTTP 200 and includes Campus facilities.
- Reduced-motion rendering retains all three rows.
- Final row layout and Welcome link visually reviewed. The full-section design screenshot uses a temporary headless-only style to finish decorative entry animations and hide the sticky header during capture; application styling is unchanged.
