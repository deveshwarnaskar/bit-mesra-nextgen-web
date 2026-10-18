# V12 scoped red/white flow background

## Change
Adapt the user's supplied AuroraBackground component for the existing React/TypeScript and plain-CSS project. Add only decorative layers behind the existing Welcome and Research sections. The primary red remains #c1121f. Pale tints result from compositing that palette over white.

The reusable component is components/ui/aurora-background.tsx; styles live in app/aurora-background.css. No Tailwind, shadcn CLI, cn utility or Framer Motion dependency is needed for this adaptation. It intentionally excludes the copied demo, nested main element, full-screen height, global dark colors, blue/violet palette, fixed background attachment, inversion and difference blending.

## Behavior and accessibility
- Existing sections still own all dimensions and content.
- Background layers are aria-hidden and pointer-events:none.
- IntersectionObserver pauses the effect off-screen and is disconnected on unmount.
- Reduced-motion users get a still decorative background; all three animated layers stop.
- Increased-contrast and print treatments reduce or remove decoration.
- Existing hero slideshow, morph clips, 3D controls, other section colors and interactions stay unchanged.

## Validation
Targeted ESLint and TypeScript passed. Production build passed with the Windows webpack path; the default Windows command environment had a literal/unexpanded ComSpec, so tool CLIs were invoked directly through Node.

A background Chrome/Playwright run at 1440x1000 compared the full page's visible homepage text, all section dimensions/background colors, video source URLs and document dimensions to a pre-change baseline: identical. Exactly two aurora components exist. Verified advancing animation on-screen, off-screen pause, reduced-motion stop, click-through behavior and the research accordion interaction. Checked widths 1920, 1440, 1024, 768 and 390 with no horizontal overflow. No new console/runtime errors; the existing unrelated favicon request was excluded.

Visual iteration: the initial aurora was too faint. Increased ribbon contrast and added a restrained curved fold; moved the Research fold into its white heading area so it is visible rather than hidden behind the photo panels. Desktop and mobile final captures were reviewed. Baseline and implementation evidence is in qa-v12.

No source-content, media or layout changes were required.

final result: passed
