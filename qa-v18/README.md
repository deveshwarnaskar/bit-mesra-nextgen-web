# Unshaded slideshow and full-width announcements

The photograph-wide hero shade and event shade elements are removed. Large baked-in event text is removed directly from two sibling photo assets. Original files are retained. The title and small captions keep local text contrast without a veil over the photographs.

Final assets:
- public/media/slideshow-v11/jubilee-clean-v18.png
- public/media/slideshow-v11/convocation-clean-v18.png

Both retain the original 1920 × 676 dimensions. Built-in image generation was used for text removal; only the edited background areas were composited into the original decoded photographs. People, buildings and other photo areas use original pixels. asset-report.json records zero pixel change across protected photo areas (Jubilee x ≥ 706; Convocation x ≥ 580), exact sizes and SHA-256 checksums. No generated faces or buildings are used.

Edit prompts:
1. Use case: precise-object-edit. Edit target: the attached original BIT Mesra Platinum Jubilee event banner. Remove ONLY the baked-in lettering '70 YEARS PLATINUM JUBILEE CELEBRATION' from the left background area, filling the letters with the original smooth warm white/ivory background. Preserve the exact 1920x676 ultra-wide composition, original colors and brightness, every person, facial identity, hands, clothing, award case, building and garden exactly. Do not add shading, dark overlays, gradients that were not already there, extra objects, new text, borders or crop. The left side should look like the same natural clean ivory negative space that was originally behind the lettering. Return the edited full banner in the exact original aspect ratio.
2. Use case: precise-object-edit. Edit target: the attached original BIT Mesra XXXV Convocation collage banner. Remove ONLY the baked-in white lettering 'XXXV CONVOCATION' and the huge faint decorative partial CON... lettering along the lower left. Continue the existing dark blue angular geometric background naturally behind the removed letters. Preserve the original dark blue colors, geometric shapes, brightness and exact 1920x676 ultra-wide collage composition, ALL people, facial identities, clothing, flowers, panels and white panel divider lines exactly. Do not crop or move anything, darken any photo, add a shade, add a color veil, change subjects, or add text. Return full banner at exact original aspect ratio.

Background patch masks: Jubilee rectangle (112,205)–(714,470), Gaussian radius 3, clipped before x706. Convocation rectangles (82,225)–(566,458) and (-20,492)–(556,696), Gaussian radius 3. Generated background references were resized to the original canvas before masked compositing.

The opening announcement strip uses the existing red label/navy body design and spans the full viewport width. Its bottom inset accounts for the top bar, header and mobile minimum scene height. The scroll hint sits above it without overlapping Apply. Existing six notice headlines and destinations are preserved, including manual next-notice navigation. Slideshow edge controls, campus film, Mission/Vision/History and hover menus retain their behavior.

Verification uses isolated headless Chrome, without interacting with the desktop. Both event slides were checked at 1920, 1440, 1100, 390 and 320 pixels, plus returning to the top after resizing while the campus film was visible. Assertions cover no shade elements, no image filters, full-width bar bounds, no clipping or overlap, all six notice destinations, pad alignment and reduced motion. No browser exceptions. ESLint, TypeScript and production build pass.
