# Spatial pillar controls — design QA

Source truth: user annotations image(20261018-021423).png (1518×742) and image(20261018-021304).png (1494×590), inspected from the supplied scratch attachment paths. Scope is the three marked pads and controls only.

Implementation: qa-v10/pads-final.jpg, qa-v10/description-0.jpg through description-2.jpg, qa-v10/mobile-open.jpg, qa-v10/width-*.jpg. Desktop CSS viewport 1518×824, deviceScaleFactor 1. Header crop removes 82px to compare 1518×742 content regions. The source contains a black area and annotations; these are reference markup, not website content. Architectural frames differ slightly as the camera moves; the foreground-pad positions and front-facing panel orientation are the comparison target. Combined source/implementation comparison was inspected, followed by focused panel and description captures.

## Findings and iterations
- P2, fixed: inherited opening photograph remained behind the mobile letterbox, producing an oversized second campus image. Fade that photograph with the actual film opacity; matched contain/cover rectangle now anchors the scene and controls.
- P2, fixed: the whole control group faded during arrival, making description text faint. Controls now use an opaque upward reveal; only their bases illuminate with arrival progress.
- P2, fixed: Escape did not close a pointer-open description when the pointer control lacked keyboard focus. A cleaned-up key listener closes the disclosure.
- P2, fixed: pointer movement across the gap between a panel and its description could close it. An invisible hit-area bridge preserves hover while reaching Read more.
- Refinement completed: taller panel faces follow the annotated upright rectangles rather than the previous horizontal cards.

## Required fidelity surfaces
- Typography: existing Manrope/DM Sans retained; upright, centered titles; smaller mobile labels remain legible; descriptions use 12px text and 1.7 line height.
- Spacing/layout: controls anchor at the three foreground pads in video coordinates; same object-fit rectangle used for overlays and video. Six viewport checks keep all faces inside the viewport and report no page overflow.
- Color: sky-blue panel surfaces and raised bases follow the requested change. Existing #003049 text, #C1121F icons and links, and the rest of the site palette remain.
- Assets: original supplied video files and WebM/MP4 sources unchanged. Existing prototype SVG icons retained. These live controls are HTML/CSS overlays, not baked into or generated inside the source video.
- Copy: original pillar titles, excerpts and destinations retained. Restored missing whitespace/punctuation in the inherited history excerpt; no new animation captions added.

## Verification
Headless browser only on the user's PC; no foreground keyboard, mouse or browser operations.
- Forward and backward native media seeks, existing 640px scroll travel and clip timing retained.
- All three hover descriptions; moving from control to description; keyboard focus, Tab to Read more, Escape dismissal.
- Touch tap at 390×844; only active description visible and fully opaque.
- Three destination routes return 200.
- Widths 1920, 1440, 1280, 1024, 768, 390; all controls within viewport, no horizontal overflow.
- Reduced-motion alternative retains visible focusable controls.
- No browser runtime errors.
- Targeted ESLint, TypeScript and production build passed.
- Detailed browser output: qa-v10/results.json.

## Implementation checklist
- [x] Remove the separate solid pillar dock.
- [x] Emerge from the marked video pads with sky-blue bases and front-facing faces.
- [x] Preserve footage, timing, content, and destinations.
- [x] Verify descriptions, keyboard/touch operation and responsive placement.

Follow-up: additional text during the film is deliberately deferred at the user's request.

final result: passed

