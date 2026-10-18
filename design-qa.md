# V11 opening slideshow and clip cleanup — design QA

Source truth: supplied images 1–11, inspected locally by their upload filenames. Pictures 1 and 2 distinguish the opening image from the existing morph. Pictures 3–9 select seven slideshow images; pictures 5–9 request removal of their baked marketing typography. Picture 10 marks the embedded blue strip and sparkle watermark. Picture 11 is review-only, not approved for implementation.

## Scope and visual evidence
- Browser-rendered implementation: qa-v11/opening-first.jpg, opening-second.jpg, film-0.25.jpg, film-0.467.jpg, film-0.99.jpg, late-hover.jpg and width-*.jpg.
- Baseline: commit 617b572 and qa-v10 captures. Existing app/visual-v9.css, app/spatial-pillars.css, homepage sections, header and footer are unchanged.
- CSS viewport 1920×1000, density 1: hero box x0/y112/1920×918. Native image layer still fills the same absolute frame. Mobile/responsive evidence at widths 1440, 1024, 768 and 390.
- Source screenshot zoom/CSS viewport is unavailable, so native provided-image pixels are not treated as equivalent CSS coordinates. The geometry guarantee comes from the unchanged layout CSS and image-wrapper positioning. The supplied pictures and implementation were opened and inspected; focused checks covered the final buttons and watermark area.

## Findings and intentional constraints
No remaining actionable P0/P1/P2 implementation findings.
- The first two selected banners retain their existing jubilee/convocation wording because text removal was requested only for pictures 5–9. Their wide source aspect ratio is cropped by the existing cover frame, as requested; no frame/boundary changes were introduced.
- Existing opening BIT MESRA title, shade, Apply Now and location text stay in place.
- The image edits reconstruct only the promotional-overlay areas. Original user uploads are retained. Five cleaned slideshow derivatives were generated with the built-in image tool.
- The navy area is baked into the holographic source. A derivative holds its final clean campus frame at about 6.6s for the remainder, before the embedded navy panel enters. This avoids inventing lawn/building imagery or painting over structures.
- Watermark cleanup is localized to the lower-right 66×70 source-pixel region in both clip derivatives. Original MP4/WebM media remain unchanged and recoverable.
- The building-completion comparison is a separate approximate still-frame proposal, not an edited moving-film replacement. It is absent from public assets and component references.

## Required fidelity surfaces
- Typography: existing interface fonts, title sizes and content preserved; five selected image captions removed.
- Spacing/layout: hero dimensions, sticky scene, transitions and 640px scroll travel unchanged; seven images use the existing cover image area.
- Color: existing site palette and panel colors retained. Final scene now shows the original campus lawn between buttons.
- Assets: original public banner7/8 used for the first two slides, without captured carousel arrows. Five supplied picture derivatives cleaned through image editing. No building additions enter the website.
- Copy/content: no new visible homepage copy, sections, faculty content or animation captions.

## Verification
- Targeted ESLint, TypeScript and production build completed.
- Seven image loads; automatic advance; pauses on hover/focus, hidden document, reduced motion, or film progress.
- Forward/reverse native video seeks; both cleaned WebM sources decode without errors.
- Three original 3D controls retain their placement, hover disclosure and destinations.
- Responsive checks report no horizontal overflow; reduced motion uses the clean static campus still.
- No runtime errors. Detailed evidence: qa-v11/results.json.
- All browser automation ran headlessly in the background.

## Review-only deliverable
BIT-Mesra-Building-Completion-Review.mp4 is an 8-second before/after still-frame comparison of a possible side-wing completion. It is not a verified architectural reconstruction. The original model silhouette is preserved in the composited preview; side insertions are approximate. It has not been wired into the site.

final result: passed
