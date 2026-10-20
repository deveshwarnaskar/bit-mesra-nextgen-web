# Compact welcome and sponsored research

Requested content is integrated into existing sections, without adding a section or extending the measured desktop page. The welcome introduction and all four existing counters are retained. Facilities copy occupies the third welcome column; narrower screens use a two-panel switch with a stable shared height. Sanctioned Grant is the fifth counter, including rupee-prefix animation and a source link.

Sponsored Research is the default view in the existing Research at BIT Mesra section. A switch retains the original Research Areas accordion in the same 400px desktop stage. Four compact project cards match the supplied reference: faculty portraits, department, complete accessible project title, funding agency, exact project amount, and status. Native horizontal scrolling supports touch, arrows, keyboard, and mouse dragging; subtle perspective and lift follow the rail position. Reduced-motion preferences remove decorative motion. All assets are stored locally and no dependency was added.

## Sources

- Public BIT Mesra homepage: https://bitmesra.ac.in/ (retrieved 20 October 2026). Facilities copy, project records, faculty portraits, and published sanctioned grant counter of 300,000,000 rupees, displayed as ₹30 Cr. The homepage does not specify a reporting period; this implementation does not describe the amount as an independently calculated lifetime total. Original project wording is retained.
- Anindita Bera project PDF: https://bitmesra.ac.in/UploadedDocuments/adminrie/files/Anindita%20Bera%20Summary%20Repro.pdf
- Rail, visible next-card peek, and interaction guidance: https://21st.dev/blog/react-carousel-components
- Perspective/wave motion inspiration: https://docs.21st.dev/@ruixen.ui/components/ruixen-carousel-wave
- Carousel interaction reference: https://ui.shadcn.com/docs/components/carousel

The component code is an original implementation adapted to the existing React/GSAP/CSS project, rather than a registry install.

## Verification

`baseline.json` records the unchanged layout before this branch. At a 1534 × 900 viewport, total document height changed from 6481px to 6473px (8px shorter). `verification.json` and screenshots cover default desktop/mobile layouts, counter initialization and completion, portrait loading, project amounts, rail buttons and keyboard, native touch swipe, both research tabs, unchanged desktop stage height, unchanged mobile welcome height across its switch, and reduced motion. Extra checks at 320, 768, 1280, and 1920px found no document overflow or counter text overflow.

Lint, TypeScript, and the production build pass. Existing lint warnings elsewhere in the repository are unchanged. No campus video, slideshow, notices, events, happenings, or campus-gallery content was modified.
