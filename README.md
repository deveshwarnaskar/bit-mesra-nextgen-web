# BIT Mesra NextGen Web

A standalone, pitch-ready public website concept for Birla Institute of Technology, Mesra.

## Why this exists

This prototype was built after reviewing the supplied in-development site at `https://bitm.cygnusdvlp.in/`. It intentionally does **not** copy that site's Drupal code or visual design. Instead it reorganises public institutional information into a faster, visitor-first interface.

### Content coverage

Fresh audit of the supplied development site:

- 60 linked public HTML pages captured from a robots-aware crawl
- 901 public faculty-directory records indexed across 76 pagination pages
- 93 public asset URLs discovered
- 1 directly linked public document discovered
- robots-disallowed admin/login/search routes were excluded
- two homepage-linked routes returned 404 during the audit (`/examination`, `/admission-notices`)

Wider institutional coverage:

- 3,883 search records imported from the existing BIT modernization project's older public-site snapshot
- archive records span pages, notices, publications, people, events, documents, departments, achievements, programmes and news
- archive results are explicitly labelled as historical/older snapshot data and are never presented as current-development-site content

## Product improvements demonstrated

- Visitor-journey homepage rather than organisation-chart navigation
- Accessible sticky navigation + mega menus
- Unified search across current development-site pages, the 901-person current directory and the 3,883-record institutional archive
- Search/filter/pagination for all 901 current faculty-directory records
- Mobile-first responsive layouts
- Clear programme, research, campus, notice and event storytelling
- Content provenance/source map for review
- ERP remains an external link to the official portal; authentication is not reimplemented in the frontend
- Current-vs-archive source separation to avoid presenting older notices as current

## Local development

```bash
corepack enable
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Quality gate

```bash
pnpm check
```

## Render deployment

This repository includes `render.yaml`. In Render, create a **Blueprint** from this repository. The service uses Node 22, installs with pnpm, builds with `next build`, and starts with `next start`.

## Content note

Selected public images and factual text from the supplied BIT Mesra development site are used only for this institutional prototype/pitch. Before a production launch, BIT should confirm final content, brand assets, image rights, URLs, ownership, analytics, accessibility and CMS integration.
