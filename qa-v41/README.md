# Original and New prototypes

Both prototypes share the public-content assets and existing supporting pages. Their homepages are separate components so future changes to New can be made without editing Original's homepage.

- **Original:** http://localhost:3500/ — the existing slideshow, scroll-driven campus film, Vision/Mission/History pads and separate announcement bar.
- **New:** http://localhost:3501/ — the existing slideshow scrolls away normally into Welcome. No campus transition, film, pad scene or separate post-slideshow announcement bar. The notice strip inside the slideshow remains.
- Explicit comparison routes: /original and /new on either preview port.

The existing HomeV9.tsx and CampusCinema.tsx were not edited. The shared OpeningSlideshow adds an optional campus-poster fallback, defaulting to its original behavior. New disables that fallback so reduced motion displays an actual slideshow photograph with manual controls.

## Start the previews

Build once using the existing project build, then start each when its port is free:

```text
node scripts/run-prototype-preview.mjs original
node scripts/run-prototype-preview.mjs new
```

The launcher uses hidden, detached processes and separate logs. BIT_PREVIEW_VARIANT selects the root homepage at runtime; the root route is dynamic. Each port's brand/home links therefore stay in that prototype. Source changes require a new build and restart. Do not start duplicate listeners or stop unrelated Node processes.

## Future edits

Original's homepage is components/HomeV9.tsx; New's is components/HomeNew.tsx and components/SlideshowHero.tsx. Scope New-only CSS below .v41-site-new or .v41-slideshow-only. Shared components, header/footer and existing global styles still affect both; clone or scope them if a future request needs different behavior.

## Verification

ESLint, TypeScript and production build passed. Background native headless Chrome tested 1366×650, 1534×750 and 390×844, plus both explicit routes and reduced motion.

- Original still loads and scrubs its unchanged 10-second campus film, revealing all three pads.
- New has zero videos, zero pad faces, zero post-slideshow announcement bars, and makes no campus blueprint media requests.
- Original and New have matching initial photograph-canvas, heading and Apply button coordinates.
- New's hero scrolls normally and Welcome immediately follows it. At 1366×650, Welcome begins at document y=650 in New versus y=1058 in Original.
- All seven subsequent sections have identical dimensions and links.
- Previous/next photos, chatbot focus/viewport bounds, docking after the slideshow and Research tabs passed.
- Reduced motion in New shows the actual photograph and manual slideshow controls.
- No runtime exceptions or horizontal overflow were recorded.

See verification.json and screenshots. Run node qa-v41/verify.mjs while both previews are active. No desktop keyboard/mouse/browser or WSL control was used.
