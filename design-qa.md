# V8 curated homepage QA

final result: passed

Scope: simplify the homepage to the Cygnus prototype's core sections while refining the existing V7 artistic direction. This is a scoped redesign, not a pixel clone or a claim that visual preference has been settled.

## Reference and implementation inspection

The current https://bitm.cygnusdvlp.in/ homepage was captured in the existing headless Chromium browser at 1440 x 1000. Its section headings and visible content were inspected. The earlier desktop reference screenshot was also inspected.

V8 was rendered from its production build in a separate headless Chromium process on the user's WSL host. A composite of every homepage section, the expanded footer and mobile viewport was visually inspected. Final hero screenshots were inspected again after narrowing desktop text and separating mobile imagery from the headline.

No desktop keyboard or mouse input, active-tab changes, or visible browser windows were used in this turn. The cloud browser was not used; this is explicitly local headless-browser verification.

## Content and composition

- Exactly eight main sections: hero, welcome/ocean, admissions, academic programmes, research, campuses, events and happenings.
- Removed the extra journey selector, faculty search, separate campus-life section, long notices panel and full-screen admissions finale.
- Four open typographic programme choices replace the long degree-description list.
- Three event previews and two editorial campus stories preserve the reference's scope.
- Native footer disclosures keep the directory accessible without showing every link initially.
- 478 to 308 visible main-content words (35.6% fewer) in the measured desktop states.
- 10,855 to 8,102 CSS-pixel document height (25.4% shorter) at 1440 x 1000.
- Retained the real campus photo-to-trace hero, original live ocean, research selector and campus selector.

## Verified

See qa-v8/results.json and screenshots in qa-v8/.

- Production build and TypeScript: pass after final CSS changes.
- Lint: 0 errors, 10 pre-existing image warnings.
- Initial and final campus hero states render; final traced-state assertion passes.
- Wave pause/resume, research selector, campus selector, desktop navigation and footer disclosures work.
- All 15 distinct internal homepage links return 200.
- No unresolved in-page anchors, broken loaded homepage images, uncaught browser errors or console errors in the main QA run.
- No horizontal overflow at 1920, 1440, 1280, 1024, 768 or 390 CSS pixels.
- Reduced-motion mode removes the long pinned hero.
- Final narrowed desktop title and mobile reading zone visually checked; targeted hero/390-pixel checks pass.
- Public data files and inner routes are unchanged.

## Visual review

Desktop headline is clear of the campus photo boundary. Ocean text remains in the pale reading zone; statistics sit over blue waves. Admissions uses an offset arch photograph, a short action area and one notice. Programmes use hierarchy and open rules instead of dense descriptions. Research maintains readable white text over its image. Campus tabs, event dates and story captions have clear hierarchy. Footer links expand on demand.

Known source-media limit: the two campus-story photographs and some campus images are low-resolution source assets. They remain visibly softer than the supplied main-building photograph. This does not block the scoped information/layout change, and no 4K fidelity is claimed.

Earlier versions are preserved and unmerged. V8 runs independently on port 3400.
