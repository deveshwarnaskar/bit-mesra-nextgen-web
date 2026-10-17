# V7 — Rooted here. Reaching beyond.

Date: 18 October 2026 (Asia/Kolkata).
Base: `design/cinematic-scroll-v6`, `ab80f852a3ec6c784ddd0bbcdf62324e81e5adb8`.
Worktree: `/home/dev/bit-mesra-nextgen-v7`.
Branch: `design/ocean-editorial-v7`.

The brief is an artistic desktop selection prototype for BIT Mesra, with crimson, white and blue, purposeful motion and preserved public content. This is a redesign, not a pixel clone of the references. Previous branches remain untouched and unmerged.

## References actually inspected

- https://bitm.cygnusdvlp.in/ — browser screenshots of its navigation, campus banner and content structure. Use its institutional completeness as the baseline.
- https://21st.dev/@jean.duthil13/components/hero-scrub — live preview and usage inspected. Selected the expanding image and scroll choreography as a behavioral reference. Full source requires sign-in in this session. No source code was copied.
- https://21st.dev/@serafimcloud/components/oceanic-depths — live preview inspected. Selected fluid blue wave surfaces and a quiet reading zone; implemented an original raw WebGL component. No source code was copied.
- https://21st.dev/@felipemenezes098/components/hero-04 — live editorial collage preview and usage inspected. Selected serif/sans contrast, overlapping images and asymmetric editorial hierarchy.
- 21st Text Reveal and Flow Field Background entries researched as additional motion ideas. GSAP already exists in the project, so no second animation engine is added.

The site's WebMCP reader was used for Hero Scrub. The 21st.dev plugin search returned no installable plugin in this account; no 21st API key was created or used.

## Composition and interactions

1. A crimson hero with an offset elliptical campus image. Desktop scrolling expands that image into a full frame, cross-fades to the existing line artwork, and reveals the second headline. Direct anchor links let visitors skip the sequence.
2. A live original blue WebGL ocean behind an introductory statement. Text reveals by word; a pause/resume button, reduced-motion support, capped rendering resolution and frame rate, intersection culling, visibility handling and a non-WebGL fallback keep the effect bounded.
3. A grouped journey index with focus/hover-driven imagery and a staggered photographic collage.
4. Academic pathways as large typographic rows, with all 20 departments and centres still reachable.
5. A full-scene research feature with three click/keyboard-operable selectors.
6. A campus-life spread, faculty search form, and six-campus image explorer.
7. Source-based notices and calendar entries, an admissions finale, and the complete existing footer directories.

The campus-life spread adds the source site's actual World Earth Day and XXXIV Convocation photographs (`gallery4.png` and `gallery2.png`) to avoid banner graphics with oversized baked-in statistics. Their native 344-pixel width remains a source-quality limitation; no claim of 4K photography is made.

The official full wordmark now gets a correctly proportioned image slot. New UI arrows use Phosphor icons instead of the garbled characters observed in V6. Existing data, archive search, faculty directory, detail routes, provenance, public media, and ERP boundaries are retained. The homepage receives the faculty count from its server page instead of importing the entire faculty JSON into the client bundle.

## Optional future video asset

No generated video is needed for the ocean; it runs in real time. The hero currently uses the two existing supplied campus images and a deterministic scroll transition. It is not a 3D reconstruction or a frame-by-frame morph.

For a richer campus morph, use the exact same campus photograph and traced-campus end image as first/last references:

> Create an eight-second, 3840 x 2160, 16:9 transition. Lock the camera and preserve the exact architecture, scale, trees and perspective of the supplied BIT Mesra campus photograph. Hold the photograph for the first second. Between seconds one and six, convert the same scene progressively into precise luminous white architectural outlines on deep blue. Tracing should follow visible edges; do not invent buildings or educational symbols. Add a subtle crimson light travelling along the existing paths. Hold the finished outline scene for the last two seconds. No text, logos, people, abrupt cuts, camera movement or looping jump. Keep the main tower visible and the left half visually quiet for website typography. Export a high-quality MP4 and, if available, 180-240 sequential WebP frames.

Review generated frames for architectural consistency before integrating them. Prefer scroll-driven frames to an independently autoplaying movie for the hero.
