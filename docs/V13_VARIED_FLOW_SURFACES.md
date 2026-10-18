# V13: varied red and white surfaces

The flowing background previously appeared only in Welcome and Research. The white admissions notice panel, Events, Happenings, hub pages, department directory, faculty, search, source map, and article templates now receive decorative surfaces.

Four CSS treatments share the existing institutional red and white palette:
- Silk: broad folded sheets for Welcome and general hubs.
- Contour: thin curved lines and a paper fold for Research, academic/directory content, and quieter notices/articles.
- Ribbons: diagonal overlapping sheets for Events, admissions hubs, search, and article surroundings.
- Petals: overlapping rounded sails for Happenings and the faculty directory.

The layers are absolute, pointer-transparent, and hidden from assistive technology. IntersectionObserver pauses offscreen animation, CSS disables motion for reduced-motion preferences, and contrast/print modes reduce or remove decoration. No new dependencies were added. React review checked effect cleanup, typed variants, and avoidance of animation-driven React state.

The opening slideshow, morphing footage, 3D pillars, section boundaries, copy, media URLs, and links are unchanged. Long archive paths also now shrink inside their search grid cards to prevent an existing narrow-screen overflow.

Validation:
- ESLint on all changed TSX files and TypeScript: passed.
- Production webpack build: passed.
- Eight routes compared against V12 at 1440px: identical text, page/section dimensions, section colors, and video source URLs.
- Home, About, Search, and article pages at 1920, 1440, 1024, 768, and 390px: no horizontal overflow.
- Decorative aria-hidden/pointer behavior, offscreen pause, reduced motion, actual transform motion, research hover, Happenings tabs and cursor-key selection, search typing and suggestion buttons: passed.
- Desktop section and inner-page screenshots plus mobile Events reviewed. Evidence and baseline are in qa-v13.

Preview: http://localhost:3500/
