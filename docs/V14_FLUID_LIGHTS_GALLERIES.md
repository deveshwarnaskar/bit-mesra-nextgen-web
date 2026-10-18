# V14: flowing lights and two gallery motion styles

The previous background treatment read as fixed paper folds. Replace it with animated red/white light currents: blurred moving gradient bands, an independently drifting light field, and a counter-moving highlight. Alternating animation directions avoid a hard loop reset. Existing contained/quiet variants, offscreen pause, reduced motion, contrast and print handling remain.

Events and What's Happening share the same MotionGallery component, card styling and staggered perspective entrance. Both offer horizontal snap scrolling, arrow controls, keyboard scrolling, pointer tilt and image depth. The news category tabs remount the same gallery motion for Blog, Vlog and Gallery. Mobile uses a compact horizontal row instead of a long vertical card list.

Our Campuses uses a different animated postcard fan. Selecting a campus or using the arrows rearranges the six existing photos in depth. Only the selected postcard is a focusable destination; all campus selectors remain available. No automatic slide rotation takes control away from the visitor.

The original photo slideshow, morphing video, spatial pillars, copy and data files are unchanged. Other home sections preserve their geometry. Existing institutional red/blue colors and the pale Happenings section color remain. No dependencies added.

## Inspiration reviewed

These are references for the interaction direction; the new components are custom implementations fitted to this project's React/GSAP/CSS setup.

- 21st.dev gallery catalogue: https://21st.dev/community/components/s/gallery
- AAYUSH duhan, Card Fan Carousel: https://21st.dev/@aayush-duhan/components/card-fan-carousel
- Kedhareswer Naidu, Stacked Card Image Carousel: https://21st.dev/@kedhareswer/components/card-deck-carousel
- Aceternity, Apple Cards Carousel: https://ui.aceternity.com/components/apple-cards-carousel
- Aceternity, Carousel and 3D Card Effect: https://ui.aceternity.com/components/carousel and https://ui.aceternity.com/components/3d-card-effect
- Aceternity, Aurora Background: https://ui.aceternity.com/components/aurora-background

## Verification

- Changed-file ESLint, TypeScript and production webpack build passed.
- All six campus selections resolve to the original destinations; previous/next wrap correctly.
- Shared gallery entrance, desktop/mobile arrows, rail keyboard control, category tabs and pointer tilt passed.
- Actual background position and transform changes sampled 1.5 seconds apart demonstrate live flow.
- No horizontal page overflow at 1920, 1440, 1024, 768 or 390px.
- Reduced motion disables the light/card entrance animations.
- Seven inner routes retain their exact text and page dimensions; original video source URLs match the previous baseline.
- No browser page errors. Desktop and mobile screenshots reviewed and stored in qa-v14.
- React review: cleaned-up observers/listeners, functional campus state updates, transient pointer data in CSS variables, no new animation library or animation-driven React render loop.

Preview remains http://localhost:3500/.
