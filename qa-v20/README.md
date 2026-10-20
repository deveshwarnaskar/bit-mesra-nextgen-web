# Slideshow readability and visible controls

The top-right link now reads “Skip to main page”, preserving its #welcome destination. The opening announcement strip remains transparent and full width. Its label, headline and notice-board arrow use small light glass backings with navy text; the headline is slightly larger and semibold. These local surfaces preserve the photograph rather than adding a page-wide shade. Minimum computed text contrast against the backing over the darkest possible photo is 12.10:1.

Previous/next slideshow arrows stay visible without hover, with light glass surfaces and navy glyphs. Mobile controls sit above the hero text. Hover/focus remains clear, and the controls hide when the campus film takes over.

Isolated headless Chrome verified all seven photos at 1534x700 and 320x760, arrow visibility without hover, previous/next wrap, transparent full-width strip, 40px Apply clearance, exact skip label/destination, notice-board navigation and campus control alignment. No desktop input or active browser session was used. No browser exceptions. ESLint, TypeScript and production build passed. See checks.json and verification.json.
