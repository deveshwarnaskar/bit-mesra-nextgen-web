# Welcome actions — v48

New-only CSS gives the two Know More links and three pillar Read More links a 12px rounded rectangle, 1px rose border, pale white/rose fill, red arrow and 44px minimum height. Existing copy, URLs, typography and other section dimensions remain unchanged. Original is unaffected.

Validation: ESLint, TypeScript and production build pass. Separate native headless Chrome checked 1366, 1024, 390 and 320px widths, all five hrefs, unchanged copy/images/other section heights, zero horizontal overflow, settled hover colour, 2px focus outline and mobile panel switching. Original computed styles match the previous production deployment. Screenshots use the real production build. No desktop input was used.

The draft script injects the same CSS for early visual review only; verify.mjs checks the compiled production preview without injected CSS.

Production verified at https://bit-mesra-new.vercel.app/#welcome at 1366px and 390px: all five links have 44px height, 12px corners and 1px outlines, with no overflow or runtime exceptions. Deployment dpl_FvcVFahV4frfhTFxgbFXTJwzky7d uses source 9d93f1a55d5e9d82aad4dfe7f376fa9a143fc3aa. Original was not redeployed.
