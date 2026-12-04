# Alex Rann Portfolio

A responsive portfolio template for Alex Rann, Web Developer & UI/UX Designer.

## Run & Operate

- `pnpm --filter @workspace/alex-rann-portfolio run dev` — run the portfolio preview
- `pnpm --filter @workspace/alex-rann-portfolio run typecheck` — type-check the portfolio
- `pnpm --filter @workspace/alex-rann-portfolio run build` — generate SEO files and build the site
- Optional `VITE_SITE_URL` — the published HTTPS origin; enables absolute canonical/share URLs and a populated sitemap

## Stack

- pnpm workspaces, React, TypeScript, Vite, Tailwind CSS, Wouter
- No database or backend is required for the portfolio

## Where things live

- `artifacts/alex-rann-portfolio/src/App.tsx` — page routes and shared shell
- `artifacts/alex-rann-portfolio/src/data/` — editable site, project, skills, design, services, about, and social content
- `artifacts/alex-rann-portfolio/public/images/alex-rann-logo.jpg` — supplied logo
- `artifacts/alex-rann-portfolio/scripts/generate-seo.mjs` — robots and sitemap generation

## Architecture decisions

- Keep portfolio content in data files so additions do not require editing page layouts.
- Populate Prizm Studios only; optional biography, skill, design, service, and social details remain configurable.
- Use `VITE_SITE_URL` only when a real published domain is available; do not commit a guessed domain.
- The contact form validates locally and opens a prefilled email draft when `site.emailDestination` is configured. It does not send email itself.

## Product

The site includes home, projects, project detail, development, design, services, about, contact, and 404 pages. Project search, category filters, responsive navigation, and optional metadata are implemented.

## User preferences

- Do not invent personal biography, experience, achievements, other projects, screenshots, testimonials, pricing, or social profiles.
- Use the uploaded Alex Rann logo and the editorial terracotta / warm-stone palette from the portfolio brief.
- Do not use the phrase “Somebody Had to Fix It” on this site.

## Gotchas

- Set `VITE_SITE_URL` to the final HTTPS origin before publishing to generate absolute sitemap and canonical/share URLs.
- Add verified contact and social details in `src/data/site.ts` and `src/data/social.ts`. Without an email destination, the form reports that it has not sent the message.

## Pointers

- See `.local/skills/pnpm-workspace/SKILL.md` for monorepo conventions.
