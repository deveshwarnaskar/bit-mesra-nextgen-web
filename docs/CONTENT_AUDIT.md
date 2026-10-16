# BIT Mesra Development-Site Audit

Audit target: `https://bitm.cygnusdvlp.in/`

Audit date: 17 October 2026

This document records what the prototype actually inspected. It is intended to keep the pitch factual and to separate observed behaviour from design opinion.

## Fresh development-site snapshot

A robots-aware crawl beginning at the public homepage discovered:

- 60 linked public HTML pages
- 93 public asset URLs
- 1 directly linked public document
- 901 public faculty-directory records across 76 pagination pages
- 2 linked public routes returning 404 during the audit: `/examination` and `/admission-notices`

The crawl excluded routes disallowed by `robots.txt` and did not attempt to access administrator, private, ERP-authenticated, or other non-public systems.

## Observed information architecture

The development site exposes content under these major themes:

- About and institutional history
- Administration and governance
- Admissions
- Academics
- Examination
- Research and innovation
- Student life and student-support cells
- Placements and career services
- Alumni
- Contact and directories
- Campuses and off-campus centres
- News, notices and events
- Accreditation and statutory information

Several top-level navigation labels in the audited homepage markup are placeholders (`#` or `javascript:void(0)`) rather than destination pages. The prototype therefore treats the information architecture as a content taxonomy rather than copying the original link structure verbatim.

## What the prototype changes

1. **Task-first navigation.** Visitors can begin with goals such as studying, current-student services, research, or recruitment instead of first understanding the institute's organisational chart.
2. **Unified search.** Current development-site content, the current 901-record faculty directory, and an older institutional archive can be searched from one interface.
3. **Current/archive separation.** Older public-site records are clearly labelled as archive material so stale notices cannot be mistaken for current information.
4. **Faculty discovery.** The 901-record directory is searchable, filterable by department, and paginated in the prototype.
5. **Responsive hierarchy.** The same information architecture is designed for desktop and mobile rather than treating mobile as a reduced desktop menu.
6. **Source transparency.** Reviewers can open the prototype's source-map page and trace captured content back to the supplied development site.
7. **ERP boundary.** ERP remains an external official portal link; the public frontend does not attempt to duplicate authentication.

## Wider archive

The existing BIT modernization project already contained a structured snapshot of the older public BIT Mesra website. A trimmed search index of 3,883 public records is incorporated as a separate archive-search source. It contains pages, notices, publications, people, events, documents, departments, achievements, programmes and news.

This archive improves discoverability and historical coverage, but its contents are **not** presented as current unless independently represented by the fresh development-site snapshot.

## Limits

The supplied development site does not expose a public sitemap or JSON:API endpoint in the audited state. Therefore “complete” means all content reachable through the audited public link graph plus the full paginated public faculty directory, not hypothetical unlinked/private Drupal records.

Before production use, BIT Mesra should validate final content ownership, image rights, accessibility, analytics, CMS workflows, canonical URLs, redirects, privacy requirements and authoritative contact details.
