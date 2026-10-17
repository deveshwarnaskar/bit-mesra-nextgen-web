# V7 design and interaction QA

final result: passed

## Scope and visual truth

This is the requested desktop redesign of V6, not a pixel-for-pixel clone. The user asked the implementer to choose effects and layouts from 21st.dev. The accepted direction is recorded in `docs/V7_ART_DIRECTION.md`.

References opened and visually inspected in the cloud browser:
- `https://21st.dev/@jean.duthil13/components/hero-scrub`
- `https://21st.dev/@serafimcloud/components/oceanic-depths`
- `https://21st.dev/@felipemenezes098/components/hero-04`
- `https://bitm.cygnusdvlp.in/`

Intentional departures: BIT's crimson/white/blue palette, real institute photography, a geometric campus portal, an original shader, retained institutional navigation, and public-information routes. Ferrari imagery and unrelated gallery artwork are not copied into the institute site. Full component source on 21st required sign-in; this work does not claim to reuse it.

## Rendered evidence

The code runs on the user's WSL host, which is separate from the cloud browser. The actual site was inspected in the user's Firefox desktop and then in an isolated local Chromium test browser using the project's existing QA runner. A cloud-hosted live preview is not claimed.

Primary screenshot viewport: 1440 x 1000 CSS pixels, deviceScaleFactor 1; screenshots are 1440 x 1000 pixels with no density correction. Additional native Firefox observations used a 1920 x 1080 desktop screenshot including browser chrome; these were used to identify issues, not for pixel comparisons.

Full-view evidence:
- `qa/hero.png`: initial crimson hero, real campus image and primary action.
- `qa/hero-line.png`: end of the scroll sequence.
- `qa/ocean-top.png`: statement, supporting copy, live ocean, statistics and pause control.
- `qa/pathways.png`: index and overlapping image composition.
- `qa/academics.png`: degree pathways and department access.
- `qa/research.png`: full-scene research feature.
- `qa/life.png`: campus-life image spread.
- `qa/campus.png`: Patna selected in the campus explorer.
- `qa/updates.png`: notices and calendar.
- `qa/finale.png`: admissions action and footer transition.
- `qa/navigation.png`: opened desktop academic navigation.
- `qa/reduced-motion.png`: reduced-motion hero.

Focused checks: the wordmark, first headline/image boundary, wave statement/supporting-copy boundary, keyboard focus ring, selected controls, dates and visible arrows were inspected at full-size screenshot resolution. These are a redesign quality comparison with the observed reference patterns, not a claim of exact source-design fidelity.

## Comparison history and fixes

1. [P1, fixed] Dark waves behind dark statement text. Moved the shader's light reading zone above the waves. Post-fix evidence: `qa/ocean-top.png`.
2. [P1, fixed] Supporting copy crossed the moving light/dark boundary. Moved it into a dedicated light reading area beside the main statement; smaller widths use a solid light surface. Post-fix evidence: `qa/ocean-top.png`.
3. [P2, fixed] Initial headline crossed the bright sky. Narrowed and moved the image portal and reduced the headline scale. Post-fix evidence: `qa/hero.png`.
4. [P2, fixed] Research content extended beyond the useful desktop viewport. Compacted the supporting heading and sized the scene against the viewport. Post-fix evidence: `qa/research.png`.
5. [P2, fixed] Campus-life banner exposed giant baked-in statistic text. Replaced it with the source site's actual Earth Day and convocation photos. Post-fix evidence: `qa/life.png`.
6. [P2, fixed] V6 contained garbled separators/arrows. V7 uses UTF-8-safe copy and Phosphor UI icons. Automated visible-text check found no matching corruption patterns.
7. The first hero test sampled scroll position 1300, before the animation's endpoint, and reported false. The targeted retest sampled the measured end of the hero; the resolve heading had opacity 1 and visibility visible. This was a test-position correction, not an animation fix.

## Required surfaces

- Typography: DM Sans and Instrument Serif render as intended, with system fallbacks. Sans/serif contrast, headline wrapping, body copy, small UI text and contextual labels were inspected. Serif letter spacing was loosened after the first review.
- Layout: asymmetric image portal, staggered photographs, grouped rows and large scene transitions follow the intended direction. Document width equals viewport width at 1440; no horizontal overflow was found there.
- Color: crimson, white, ink blue and moving ocean blues are consistent. Reading text is separated from moving low-contrast regions.
- Images: supplied institute artwork and source photographs are used. Original source media are preserved; two source gallery photos were added. Several source photos are low resolution; see the P3 note below.
- Copy/content: existing data, source detail routes, archive search and faculty directory are preserved. Header wordmark proportions are corrected. Existing dates remain source-based. No claim is made that every archived source item is a current announcement.

## Interaction and technical results

See `qa/results.json`.

- Initial hero and final traced-campus state passed.
- WebGL canvas initialized in the isolated test browser.
- Wave pause and resume button states passed.
- Keyboard focus changed journey imagery and retained a visible focus ring.
- Research selector changed title and scene.
- Campus selector changed the selected campus.
- Faculty form navigated to `/faculty?q=Physics` and returned matching cards.
- Academic mega menu opened.
- Reduced-motion mode removed the long pinned hero sequence.
- 24 key routes returned HTTP 200.
- Tested image requests succeeded.
- No browser console errors or uncaught page errors were recorded in the main and targeted final runs.
- `pnpm lint`: passed, 0 errors and 10 existing image warnings in retained components.
- `pnpm typecheck`: passed.
- `pnpm build`: passed after the final source changes.
- Data and library directories are unchanged from the V6 base.

## Follow-up polish / limits

[P3] Several source-site campus and gallery photographs are only thumbnail resolution. Genuine high-resolution institute photographs would improve the supporting sections; this prototype does not fabricate 4K source photography. The optional generated campus morph is specified in `docs/V7_ART_DIRECTION.md` and is not needed for the live ocean.

Desktop is the requested design target. Responsive fallback CSS exists, but this run is not a comprehensive mobile audit. These checks do not constitute a full accessibility certification or validation on every GPU/browser. The fallback and reduced-motion behavior remain available.
