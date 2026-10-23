# BIT Mesra visual review — captured 23 October 2026

Scope: the existing homepage at 1366×768 and 390×844. Task: understand the institute, inspect navigation, find programmes and admissions, then research and campuses. These are current captures, not older QA screenshots. No design changes were made as part of this review.

## 1. First impression — strong on desktop; mobile needs polish

The desktop photograph, BIT/Mesra identity and Apply action establish a clear first impression. On the phone, the photograph crops out much of the group and large outlined lettering competes with the picture. The robot also shares the location-text area.

Priority: provide a deliberate crop and text-safe placement for each mobile slide. Keep the original photograph colors; no broad dark shading. Preserve the robot above Apply, with enough clearance from nearby text.

![Desktop opening](01-first-impression-desktop.jpg)
![Phone opening](07-first-impression-phone.jpg)

## 2. Navigation — healthy visual structure

The About menu is complete and its red summary panel gives context. It has ample room, although the menu is much taller than the visible link groups require.

Opportunity: tighten the unused menu height slightly, and verify equivalent keyboard and touch behavior before presenting the demo. This capture confirms the hover state, not a complete keyboard audit.

![About navigation](02-navigation-desktop.jpg)

## 3. Academic programmes — balanced layout; small secondary labels

The four programme choices scan well, including the phone's two-column layout. The small programme descriptions under the large UG/PG/PhD labels are harder to read. The images have a generic stock-photo feel.

Priority: strengthen the existing small labels without making the section taller. Consider verified BIT teaching/lab photographs with consistent crops. Ensure comfortable focus states and tap targets.

![Desktop programmes](03-academic-programmes-desktop.jpg)
![Phone programmes](08-academic-programmes-phone.jpg)

## 4. Admissions — clear action; notices need a clearer ending

The enquiry button is prominent and the red/white split works. The desktop notice list ends midway through a headline with little indication that the list scrolls. The captured Current Admission Notice panel also contains a closure notice dated 2024.

Priority: add a gentle bottom scroll cue and keep visible rows looking complete. Separately verify which notices are current and which should be archived, preserving the source wording. The numbers above the desktop panel were captured during their count-up and are not evidence of incorrect final figures.

![Desktop admissions](04-admissions-desktop.jpg)
![Phone admissions](09-admissions-phone.jpg)

## 5. Research — useful hierarchy; full titles need an easy reading path

Researchers, project titles and funding amounts are clearly separated. Longer titles truncate, and small metadata competes with the larger amount.

Opportunity: make the full project title easy to inspect on both click/tap and keyboard focus, while retaining the compact rail. Keep funding and researcher metadata consistent.

![Research](05-research-desktop.jpg)

## 6. Campuses — healthy grid; verify and harmonize photography

All six campuses are visible and the gapless mosaic reads well at both sizes. Photograph quality and lighting vary. The Kolkata photograph visibly resembles the main tower seen in Mesra imagery; this is a verification flag, not a confirmed identification.

Opportunity: confirm each campus image against official sources and use consistent crop/white balance. Preserve the two rows of three and the blue backdrop.

![Desktop campuses](06-campuses-desktop.jpg)
![Phone campuses](10-campuses-phone.jpg)

## Recommended order

1. Mobile slideshow crop and lettering placement.
2. Notice-list scroll affordance and current/archive verification.
3. Small-label readability and comfortable interactive targets.
4. Confirmed, consistent campus and programme photography.
5. Full research-title inspection and menu-height polish.

Keep the established palette, content, animation and compact page proportions. These are proposed improvements, not edits approved or applied by this review.

## Evidence limits and references

The visual states were captured in a separate native headless browser without desktop mouse/keyboard control. The server returned HTTP 200, homepage hydration completed, and no runtime exception was recorded. This is a visual review, not full accessibility conformance, route validation or institutional data verification. Contrast ratios, screen-reader output, complete keyboard flows and reduced-motion behavior were not audited here.

Readability and target-size recommendations are grounded in W3C guidance:
- [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)
- [Contrast (Minimum)](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)

The machine-readable capture is in capture.json; capture.mjs reproduces the background review.
