# Alex Rann — Portfolio

Built with React, TypeScript, Vite, and MDX—configured for full content, page, section, and visual editing in **Pages CMS** (`.pages.yml`).

## Run locally

```sh
npm install
npm run dev
```

## Edit everything in Pages CMS

Every page, custom section, project, image, link, color, font, and glass/layout token lives in `content/**/*.mdx` and is mapped in `.pages.yml`:

- **Create new pages:** Add an entry under **Custom pages** (`content/custom-pages/*.mdx`). Toggle **Show automatically in top navigation** (`showInNav: true`) to add it straight to the navbar, or manage links manually in **Navigation**.
- **Add & reorder sections on any page:** Every page (`Home`, `Web Dev`, `UX/UI`, `Photo Editing`, `Practice`, `Contact`, `Projects`, and `Custom pages`) includes a **Custom page sections** (`sections`) builder supporting 8 section types:
  - `text-block` (heading, copy, alignment, buttons)
  - `split-media` (copy + image on left or right)
  - `feature-grid` (2 or 3 column glass cards with optional images & links)
  - `image-gallery` (2 or 3 column lightbox gallery)
  - `before-after` (interactive drag-handle comparison slider)
  - `cta-banner` (glass call-to-action strip)
  - `faq-list` (expandable Q&A accordion)
  - `embed` (responsive iframe embed)
- **Contact form switcher:** Switch `content/pages/contact.mdx` between `custom`, `tally-embed`, and `tally-link`, and manage all 8 official SVG platform icons (including `mailto:` email).
- **Theme & Glass:** Edit accent colors, surfaces, Google Fonts, corner radius, and glass blur in `content/site/theme.mdx`.

## Verify

```sh
npm run typecheck
npm run build
```
