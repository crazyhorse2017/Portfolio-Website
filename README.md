# Alex Rann portfolio

## Run locally

```sh
npm install
npm run dev
```

## Edit portfolio content

- `src/data/site.ts`: name, title, location, and navigation
- `src/data/projects.ts`: project directory and project detail content
- `src/data/development.ts`: development tools and technology groups
- `src/data/design.ts`: areas of design work
- `src/data/services.ts`: service list and optional descriptions
- `src/data/about.ts`: optional personal details and portrait path
- `src/data/contact.ts`: contact details and introduction
- `src/data/social.ts`: public social profile links

Put project imagery in `public/images/projects`. For each image, add its path, useful alt text, and optional caption to the project's `thumbnail` or `gallery` fields. Gallery images open in a full-screen preview with a close button and Escape-key support. The project detail page hides optional sections when their data is missing.

The contact form validates and lets visitors copy a message draft. It does not send email until a delivery method is configured; it tells visitors this directly rather than pretending a message was delivered.

## Production SEO

Set `VITE_SITE_URL` to the canonical production origin before building. The build then adds canonical URLs, an XML sitemap, and a sitemap reference in `robots.txt`. No production domain is assumed in the source.

```sh
VITE_SITE_URL=https://your-domain.example npm run build
```

## Check and build

```sh
npm run typecheck
npm run build
```
