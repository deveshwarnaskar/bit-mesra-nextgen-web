# Hero captions, Mission symbol and desktop hover panels

The slideshow photographs remain unchanged. An event-specific navy mask covers the embedded jubilee/convocation lettering, and the same event names appear as separate HTML captions above the hero title. Captions never overlap during the existing photograph crossfade. The title uses bold BIT and an italic serif Mesra with the existing red accent; no title animation was added. Other slideshow photographs, page sections and navigation-bar geometry retain their layout.

The Mission pad now has a white target on a blue badge that covers the duplicate baked-in bulb. It follows the same measured video control plane and appears with the later pad artwork. Vision and History keep their existing symbols. The original video bytes, pad positions, content links and description text are unchanged.

Desktop mega panels reset the inherited translateX(-50%) centering rule that placed half of each panel outside the screen. Each popup spans the full header width with the existing link groups on the left and a red photographic title/summary panel on the right. Popups attach directly below the header and retain hover and keyboard-focus opening. The header bar and mobile navigation component were not redesigned.

Checks: lint, TypeScript and production build pass. qa-v16/verify.mjs opens a separate headless Chrome profile and checks both event captions, still title, all seven desktop menus, full-width popup bounds, right-hand red summaries, keyboard opening, video pad alignment, the unique Mission target and responsive layouts at 1920, 1440, 1100 and 390 pixels. No page exceptions were observed. Results and screenshots are retained under qa-v16. No desktop mouse or keyboard control was used.
