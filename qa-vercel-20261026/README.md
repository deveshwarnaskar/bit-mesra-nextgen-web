# Vercel production deployment — 2026-10-26

Original: https://bit-mesra-original.vercel.app/
New: https://bit-mesra-new.vercel.app/

Both deployed from commit78013756fc53986d76b9e1028de3c31d7f4c4910 on design/program-frames-v46, through Vercel's GitHub integration, to separate projects with BIT_PREVIEW_VARIANT=original/new. Node24, frozen pnpm install, pnpm build. Both reached READY; deployment IDs/settings are recorded in deployments.json. No website source was changed for deployment. Preview/deployment URL protection was retained; production domains were tested anonymously.

Live browser verification: a separate native headless Chrome process on Windows, without desktop input or the active browser. Original hero, one campus video (loaded and scrubbed to9.995seconds), three pads and announcement verified at desktop1366. New root identifies the correct prototype, has no campus film/pads/post-hero announcement, and keeps its slideshow controls, portrait, 24-logo chain and animated statistics. All four program frames measure2:1 at desktop1366 and phone390. No browser exceptions or page overflow. No failed website asset requests; Chrome's automatic /favicon.ico probe returns a pre-existing404, recorded as a non-blocking warning in verification.json. Public pages do not redirect to Vercel login. Screenshots and browser report are retained.
