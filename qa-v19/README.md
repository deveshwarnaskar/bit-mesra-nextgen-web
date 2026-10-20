# Transparent opening notices and notice-board navigation

The opening slideshow announcement strip is transparent across its full width, including its label. A thin rule and local text contrast keep the photographs visible. Apply Now has a minimum 40px vertical gap above the strip, calculated from the scene viewport inset and notice height. Short desktop windows and mobile captions adapt to preserve separation.

The far-right arrow is a native link to #notice-board, the existing Current Admission Notice panel. It scrolls to that panel below the header and moves focus to it; it no longer cycles the opening headline. Existing headline rotation and individual destinations remain unchanged. The separate announcement strip after the film retains its design.

Verification uses an isolated headless Chrome profile with no desktop input. Jubilee, Convocation and sunset slides pass at 1920x1080, 1534x700, 1534x615, 390x844 and 320x760. Assertions verify transparent backgrounds, full breadth, viewport bounds, at least 40px clearance from Apply Now, no caption or scroll-hint overlap, successful desktop and mobile notice-board navigation, all six notice records and live campus pad alignment. ESLint, TypeScript and production build pass. See checks.json and verification.json.
