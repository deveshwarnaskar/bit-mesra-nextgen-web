# Fixed photographic campus background

Our Campuses now uses the exact main-building photograph behind the official site's Achievements area, matching the supplied reference. The source photograph is stored locally and is unchanged. A cool navy CSS overlay keeps white headings and controls readable; no blur filter is used. The solid red campus background, red selection text, and red-tinted postcard shadows are replaced with navy/white treatments scoped to this section.

The photograph and overlay use background-attachment: fixed with a centered cover image. Only the campus content moves with the document; neighbouring sections retain their existing backgrounds. Section heights, postcard dimensions, fan animation, selectors, links, and the earlier transition pacing are preserved.

Source photo: https://bitmesra.ac.in/defaultImages/default_header.png
Source fixed-background rule: https://bitmesra.ac.in/Themes/style_blue.css (.bg3::before)
File size and SHA-256 are recorded in photo-source.json. fetch-photo.mjs reproduces the download.

## Verification

Headless Chrome checked desktop 1366 × 650, phone 390 × 844, and tablet 768 × 900. All section heights match the baseline. The fixed attachment is applied to both background layers. Between paired screenshots, content moves by 70px on desktop and 40px on phone while 225 sampled background pixels remain identical within one RGB channel level (normal rendering rounding). fixed-pixel-check.json records the comparison and the PNG pairs retain the evidence.

All six campus selectors, the next arrow, overflow containment, and reduced-motion behaviour pass. Desktop, mobile, and tablet screenshots were visually inspected. There are no browser errors. Lint, TypeScript, and production build pass.

Application changes: app/campus-backdrop-v29.css, its import in app/layout.tsx, and public/media/campus-backdrop-v29.png.
