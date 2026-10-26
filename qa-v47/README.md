# New Welcome typography (v47)

The change is scoped to New's Welcome section. Original's appearance and production deployment are preserved.

Main introduction: 13px -> 17px desktop; 12px -> 16px phone. Equipped for innovators: 12px -> 16px. Vision/Mission/History body: 12px ->15.5px desktop /16px phone. Links14px, caption18px/13px, credential values15px/details12px, statistics labels13px. Darker existing navy shades and a consistent1.75 line height improve legibility. Body copy is unchanged, with three existing phrases emphasized.

The BIT Mesra heading pairs the existing sans serif with an italic red Georgia Mesra; Vision/Mission/History use Georgia headings. Georgia is a system font, so no new external fonts or downloads. The old trailing decorative dot was removed. No new text, images, background effects, or interactions.

WelcomeInfo now accepts ReactNode so New can emphasize existing phrases; Original continues to pass the unchanged plain string.

## Validation
ESLint, TypeScript and production build passed. Native separate headless Chrome verified widths1534,1366,1024,390,320 against the existing published New site:
- Introduction textContent exactly equals the source welcome string.
- Main/equipped and pillar type sizes meet the increased sizes; zero page overflow.
- Other sections have identical heights and links to the published baseline.
- Mobile About/Equipped switch and reduced-motion visibility work.
- Portrait remains sharp and unmasked.
- Original's existing copy/font size remain unchanged.
- No browser exceptions.

Full-section screenshots may include the fixed navigation at the captured scroll position; viewport screenshots show the actual visitor view.
