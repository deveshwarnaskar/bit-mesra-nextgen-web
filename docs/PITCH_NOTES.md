# Pitch Notes

## 30-second version

> I reviewed the new BIT Mesra development website and rebuilt the public experience around what visitors actually come to do. This prototype keeps the institute's public information, but adds task-first navigation, a unified search, a searchable 901-person faculty directory, clearer research and programme discovery, a mobile-first interface, and a transparent content source map. I also connected an older 3,883-record BIT public-site archive without mixing historical data into current notices. It is a standalone Next.js implementation and is ready to deploy on Render.

## Demonstration order

1. **Homepage hero** — establish the visual direction and BIT identity.
2. **“What brings you to BIT?”** — show that navigation starts from visitor goals.
3. **Mega menu / mobile menu** — show the full institutional information architecture.
4. **Search** — search for `Scholarship`, `Space Engineering`, or `Academic Calendar`; point out the explicit separation between current-development content, faculty, and the older archive.
5. **Faculty directory** — search a name or filter a department; explain that 901 public directory records from the supplied development site are indexed.
6. **Departments / Research / Admissions** — show reusable section hubs rather than one-off pages.
7. **Content coverage** — open `/source-map` and explain exactly what was captured and what was deliberately excluded.
8. **Mobile screenshot** — show that the same concept is designed for mobile, not just shrunk down.

## Evidence-backed differences from the supplied development site

During the audit snapshot:

- the homepage crawl exposed 60 linked public HTML pages;
- the faculty directory required 76 paginated listing pages for 901 records;
- multiple primary navigation labels were placeholder links rather than destination URLs;
- two linked public routes returned 404 (`/examination` and `/admission-notices`);
- no usable public sitemap or JSON:API index was exposed at the tested endpoints.

Do not frame these as attacks on the other team. Frame them as concrete opportunities the prototype solves.

## What to say if asked whether this is production-ready

The frontend and deployment path are working and the content architecture is demonstrable. A real production handover would still require BIT's official CMS/content workflow, final authority-approved copy, image/brand rights, accessibility review, analytics, redirects/SEO, security review and integration ownership. ERP authentication intentionally remains outside this public frontend.

## Technology answer

- Next.js 16
- React 19
- TypeScript
- responsive CSS design system
- server-side archive search API
- static generation for section/content pages
- Render-ready Node deployment
- public content indexed from the supplied development website plus a separately labelled older BIT archive snapshot
