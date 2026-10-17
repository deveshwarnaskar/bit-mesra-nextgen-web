# V9: full visual rebuild with the supplied campus films

Date: 18 October 2026, Asia/Kolkata.
Base: V8, 65d9f36f9af48d8a50548ca578c358de04f855ec.
Branch: design/campus-cinematic-v9.
Worktree: /home/dev/bit-mesra-nextgen-v9.
Preview: http://localhost:3500/

## Brief

Completely replace the rejected first screen and page design. Preserve the Cygnus prototype's content and vibrant colours. Integrate both uploaded campus films into a compact scroll sequence. The screenshot's three destinations are Our Vision, Our Mission and Our History. Work entirely through background commands and a separate headless browser.

## Visual and motion references inspected

- https://bitm.cygnusdvlp.in/ — current section screenshots, actual visible content, source assets, original counter values and computed colours.
- https://21st.dev/@arunachalam/components/scroll-expansion-hero — live media-expansion preview and public usage/source information.
- https://21st.dev/@minhxthanh/components/interactive-image-accordion — live preview and publicly delivered compiled component implementation; active-item state and expanding image-panel behaviour studied.
- https://www.mica.edu/ and https://www.fastspot.com/ — university presentation and strong typographic/photographic hierarchy.
- https://www.brightscout.com/ — agency reference opened; initial hero had limited visible content in headless capture, so it was not treated as a verified visual template.
- https://animata.design/docs/button/work-button and https://animata.design/docs/button/ripple-button — public button interaction code studied.
- https://tympanus.net/codrops/2026/06/10/building-horeca-advanced-motion-design-in-webflow-without-the-performance-trade-offs/ — native sticky layout and bounded motion implementation studied.
- https://gsap.com/docs/v3/Plugins/ScrollTrigger/ — scroll-linked timeline API.

The code is an original implementation in the existing React/GSAP stack. It does not claim to copy gated 21st component TSX. The 21st preview's public compiled client code was inspected without authentication changes.

## Design changes

- Remove the elliptical image, crimson poster-style first screen and serif slogan system.
- Full-width campus visual, oversized institutional name, photographic hierarchy and a red Apply Now action.
- One 640-pixel desktop scroll segment combines both supplied films, with a brief dissolve between them.
- The architectural model progresses first; the holographic clip resolves into the campus scene.
- Stop before the generated picture-only destination icons/text appear, then reveal three real accessible links over the final scene.
- Original red/blue/white source colours retained exactly: #C1121F, #003049, #FFFFFF, with a pale blue secondary surface.
- Restore original welcome text and source counters, rather than replacing them with slogans.
- Red admissions composition with an angled pale surface, enquiry dialog, all six notice entries in a bounded panel and the original brochure label.
- Original programme photographs, large typographic labels, cut corners and the original institute line illustration.
- Three expanding research image panels, with focus/click controls and real detail links.
- Six-campus photographic mosaic on the source red.
- Four source event entries, with their original dates and imagery.
- Blog, Vlog and Gallery tabs preserve all four items in each category without stacking three long sections.
- Button fill/arrow motion, image hover motion, focused research states, tab transitions, dialog states and footer disclosures.

## Content and functional boundaries

Source content lives in data/home-reference-v9.json. Dynamic counter animation values were ignored in favour of the source data-original values: 71+, 50000+, 780 and 79. Existing faculty, archived search and source-detail data are unchanged.

The reference's brochure label points to a file named Admission Closure Notice AY 2022-23.pdf. V9 retains the visible 2026-2027 label but routes it to matching brochure resources in search rather than calling the old closure notice a current brochure.

The enquiry retains the source programme choices and fields. This frontend prototype prepares an email for the visitor to review and send; it does not claim an admission enquiry has been submitted to an institutional backend. No email was sent during testing.

## Supplied media

Original files: Architectural_animation_of_unive…_20261018022927.mp4 and University_campus_holographic_br…_20261018022903.mp4, both 1280 x 720, about ten seconds. Their existing downloaded copies matched the attachment sizes.

Derived muted MP4 and WebM encodes use frequent keyframes for seeking. Original downloaded files are untouched; checkout-local intermediate copies are ignored. Both formats are supplied because the existing headless Chromium build cannot decode H.264 MP4. WebM decoding, actual time advancement and reverse seeking were verified.

A clean photographic frame is used for the opening, before the generated lower UI enters. The sequence is scroll controlled, not autoplayed. Reduced-motion mode shows a still campus view with all three links and no long sticky sequence.

## Validation

See design-qa.md, qa-v9/results.json and qa-v9 screenshots. No desktop keyboard/mouse input or active-tab changes were used. Earlier branches and previews remain available; no merge was performed.
