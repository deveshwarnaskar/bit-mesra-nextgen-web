# V9 cinematic redesign QA

final result: passed

This is a complete visual redesign of the rejected V8 homepage, retaining the reference prototype's content and colours. It is not a claim of pixel cloning or that the user's visual preference has been settled.

## Evidence inspected

The live Cygnus homepage was captured by section at 1440 x 1000. Original content, source images, counter attributes and computed colours were inspected. The uploaded screenshot was viewed directly, and both supplied videos were inspected through multiple actual frame extracts.

The 21st expanding-media and image-accordion live previews were captured. The accordion's publicly delivered compiled client implementation was inspected. MICA/Fastspot university references and Animata/Codrops interaction implementation references were also read. Sources and limits are recorded in docs/V9_CINEMATIC_REDESIGN.md.

The implemented page was inspected through screenshots of every section and actual video positions, including full-size opening and final-state captures. Browser verification used the existing isolated headless Chromium runner on the user's WSL host. No visible browser window, desktop input or active-tab changes were used. A cloud-hosted deployment is not claimed.

## Composition and content

- New full-width campus first screen, institutional typography and red Apply Now action.
- Two real supplied clips, controlled by one short scroll sequence.
- Final Vision/Mission/History links use the exact source destinations and excerpts.
- Original welcome paragraph and data-original counters preserved.
- Exact source red #C1121F and deep blue #003049 verified in the browser.
- Six original admission notices, all original enquiry programme options, four academic programme labels/photos, three research fields, six campuses, four event entries and all four Blog/Vlog/Gallery entries retained.
- Admissions surfaces, image programme panels, expanding research panels, campus mosaic, event-date treatments and tabbed happenings replace the V8 section compositions.
- Existing faculty, archive and inner-page data remain unchanged.

## Fixed during visual and functional review

1. The existing headless Chromium build could not decode H.264 MP4. It displayed a poster while still returning successful HTTP responses. Added WebM sources ahead of MP4 fallbacks and verified real decoding, changing currentTime and reverse seeking. Historical failed states remain in qa-v9/results.json as originalMp4Check.
2. The supplied holographic ending contains picture-only icons/text. Stop at eight seconds, before those generated controls enter, and replace the intended end state with three real clickable links.
3. The opening frame originally included the generated lower UI band. Changed it to the clean 6.6-second photographic frame, with a new asset filename to avoid reusing the image optimizer's earlier cached version. Final evidence: qa-v9/hero.png.
4. The inherited footer image rule shrank the institute wordmark. Corrected its dimensions. Final evidence: qa-v9/footer.png.
5. Desktop Vision/Mission/History icons now align across the photo-to-blue boundary, with clear titles and excerpts underneath.

## Verification results

See qa-v9/results.json.

- Both WebM clips decode with readyState >= 2 and no media errors.
- Architecture time advances to about 4.1 seconds at quarter progress and 9.7 seconds at its end.
- Holographic time advances through its line-to-campus transition, stopping at 8 seconds.
- Reverse scrolling successfully seeks backwards.
- Actual desktop scrubbing travel is 640 CSS pixels.
- Final state reveals three working pillar links to node-14, node-36 and node-35.
- Research activation works with keyboard focus and pointer/click interaction.
- Blog, Vlog and Gallery each expose four source items; tab arrow-key navigation works.
- Admission enquiry dialog opens/closes and validates fields; preparing the enquiry produces a reviewable mailto link. No message is sent in testing.
- All 33 distinct internal homepage links return HTTP 200.
- No unresolved in-page anchors or broken loaded homepage images.
- No horizontal overflow at tested 1920, 1440, 1280, 1024, 768 and 390 widths.
- Reduced-motion layout shows the photographic campus and three destination links without long pinning.
- No console errors or uncaught page errors in the primary browser check.
- Production build and TypeScript pass on the final implementation.
- Lint: 0 errors, 10 existing image warnings.

## Limits

The supplied clips are 1280 x 720 and contain generated architecture; they are not a photogrammetric campus reconstruction. Source gallery/campus images remain limited by the reference site's original resolution. Their text, dates and source truncations are preserved rather than relabelled as newly verified current information.

The reference's 2026-2027 brochure label links to an older closure-notice file; the redesign sends that label to matching brochure resources in search. The enquiry uses an explicit email-review handoff because this is the retained frontend prototype, not an institutional form backend.

Earlier versions are preserved and unmerged. Preview runs independently on port 3500.
