# V8: a curated selection prototype

User direction: keep the first page light, follow the Cygnus prototype's section scope, prioritize artistic design, and do all work in the background without typing into or driving the user's desktop.

Base: V7, e08e08b1138b95d5e0f4c07650aec08d6146fd31.
Isolated worktree: /home/dev/bit-mesra-nextgen-v8.
Branch: design/curated-home-v8.

The live https://bitm.cygnusdvlp.in/ homepage was captured using the existing headless Chromium runner. The observed section order is hero, announcement, welcome, admissions, academic programmes, research, campuses, upcoming events, happenings, footer. V8 follows that scope, with a compact announcement strip.

Changes:
- Remove the extra audience-journey selector and homepage faculty search.
- Replace the separate campus-life spread with two linked happenings previews.
- Remove the long notices panel and repeated full-screen admissions finale.
- Keep a concise admissions scene, one admission notice, four programme choices, one research scene, one campus selector, three event previews, and two stories.
- Preserve the scroll-linked campus photo-to-trace treatment and live blue waves from V7.
- Use an asymmetric photographic admissions composition and open typographic programme index.
- Collapse footer directory groups using native, keyboard-accessible details elements; all existing directory links remain available.
- Shorten the desktop pinned hero and tighten section spacing.

At 1440 x 1000, the automated browser measurement found 478 main-content words before and 308 after (35.6% fewer); document height fell from 10,855 to 8,102 CSS pixels (25.4% shorter). These are measurements of the tested states, not universal viewport-independent counts.

No content/data files, source detail pages, archive search or faculty directory are removed. New source images or a video are not required for this scoped edit. Current small gallery/campus source images remain an asset-quality limit.

Execution constraint: use background shell/file operations and the existing headless browser only. Do not send keyboard/mouse input, change active tabs, or open visible windows. The V8 preview uses port 3400; earlier previews are left running.
