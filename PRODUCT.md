# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Hiring managers and technical recruiters evaluating Krishna Dobhal for full-time backend / full-stack software roles. They skim on desktop between other candidates and decide in under a minute whether to read on or reach out.

## Product Purpose

Personal portfolio of Krishna Dobhal, software developer (Gurugram, IN). It proves he builds backend systems and product surfaces that hold up under load, and gets the visitor to make contact. Success: a recruiter reaches the contact section or the GitHub/LinkedIn links with enough evidence to shortlist.

## Positioning

Shipped, measurable backend work at early career: Elasticsearch indexing across 95+ rollover indices, a 50K/day event identity pipeline, 30–40% lower cost per verified lead, a 75MB terminal SQL client, plus 40+ merged open source PRs into large agent projects (claude-mem 119k stars, OpenMausBot 27k).

## Operating Context

Next.js app router site (`src/app`). Home page sections: hero, now, stats, experience, projects, toolkit/education, contact footer. A separate `/open-source` page shows ten merged PRs as a horizontal ticket gallery.

## Capabilities and Constraints

- Shared typography and tokens live in `src/app/globals.css` (semantic classes `text-h3`, `text-label`, `text-body`, `text-small`); reuse them.
- Lenis smooth scroll provider wraps the app.
- Content is real and must not be invented: no testimonials, clients, pricing, or extra projects.

## Brand Commitments

- Name: Krishna Dobhal. Font family Archivo.
- Visual world binding from the user (2026-12-03): the home page takes the `/open-source` page's world (aqua water, cream paper, deep-blue ink, rust accent, beach finds), with layout and interaction ideas from miscstudio.nl: a three.js 3D work ring, a pinned scroll step dial, and a dot-particle hero.

## Evidence on Hand

- Experience: Outbox Labs (Feb 2026–present), AntWorks Financial Buddy (Mar 2025–Feb 2026), bullets in `src/Component/Experience/page.tsx`.
- Projects: DBShell, Streaming (`src/Component/Projects/page.tsx`). No screenshots exist yet.
- Stats: 50K, 95+, 40%, 75MB (`src/Component/Stats/page.tsx`).
- Open source: ten merged PRs with logos in `src/app/open-source/`.
- Education: B.Tech CS, Maharshi Dayanand University, 2021–2025.
- Absent: photos of Krishna, project screenshots, testimonials.

## Product Principles

1. Evidence first: numbers and shipped work before adjectives.
2. A recruiter must get the gist without the 3D; motion is a reward, not a gate.
3. One world across pages: home and open source feel like the same place.
4. Never fabricate content.

## Accessibility & Inclusion

Respect `prefers-reduced-motion` (existing pages already do). WebGL scenes need a plain HTML fallback with the same content.
