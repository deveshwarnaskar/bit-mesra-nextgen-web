# Small robot chat guide

Adds a fixed 76px robot button (68px on phones) at the lower-right. It uses the supplied robot's real 10-second waving motion with the grey background and ground removed. The cutout preserves the robot's proportions and has no containing pad. Transparent WebP (120 frames, 176 × 176, 874372 bytes) and a transparent PNG poster are served locally. Reduced motion selects the still poster through picture media selection.

The compact popup provides a message log, keyboard submission, quick questions, source links, and site-index search. Common topics route to existing admissions, academic programmes, facilities, research, and contact information. Other questions use the existing /api/archive-search endpoint. This is a public-site guide with local responses and retrieval, not an external language-model integration. It does not add a paid service, API key, new package, or external message provider.

Drag the robot to snap it to any of the four corners. A header button cycles corners for keyboard users. Pointer capture, movement thresholds, suppressed drag clicks, and cancelled native HTML dragging keep click and drag distinct. Escape closes the panel and restores trigger focus. A non-modal dialog lets users continue using the page.

The robot clears the slideshow's notices, slide controls and skip link. The panel adapts to each dock and short phone viewports. The existing page dimensions, campus video, slideshow, icons, card rows, colours and animations are unchanged. Footer receives only an anchor ID for the contact reply.

## Verification

- node qa-v37/checks.mjs: ESLint, TypeScript and production build pass.
- node qa-v37/verify.mjs: isolated headless Chrome desktop 1366 × 650 and phone 390 × 844; also 390 × 460.
- Initial chat is closed; transparent image corners verified in a browser canvas.
- Real pointer clicks open chat. Enter sends messages. Admissions/library/location responses, actual NAAC archive retrieval and unknown-question fallback verified.
- Header corner cycling and actual pointer drags work in all four corners. Dragging does not open chat.
- Panel and robot stay within the viewport; Escape restores focus; no horizontal overflow or runtime exceptions.
- Reduced motion selects bit-robot-poster.png.
- All original section heights match v36.
- Desktop and phone screenshots visually reviewed.
- Native Windows media hashes match the generated local assets.

Media regeneration requires ffmpeg, Python, Pillow, NumPy and SciPy:
python qa-v37/process-robot.py <original-video.mp4> <output-directory>
The original upload is not modified. The output animation/poster can be copied to public/media/chatbot under the bit-robot filenames. media.json records the source and final asset hashes.
