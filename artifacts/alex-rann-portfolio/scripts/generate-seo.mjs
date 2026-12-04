import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const publicDir = path.join(root, 'public');
const configuredUrl = process.env.VITE_SITE_URL?.trim().replace(/\/+$/, '');
const paths = [
  '/',
  '/projects',
  '/development',
  '/design',
  '/services',
  '/about',
  '/contact',
];

if (configuredUrl) {
  const parsed = new URL(configuredUrl);
  if (parsed.protocol !== 'https:' || parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new Error('VITE_SITE_URL must be the HTTPS origin for the published site, with no path or query.');
  }

  const projectSource = readFileSync(path.join(root, 'src/data/projects.ts'), 'utf8');
  const slugs = [...projectSource.matchAll(/\bslug:\s*'([^']+)'/g)].map((match) => match[1]);
  paths.push(...slugs.map((slug) => `/projects/${slug}`));

  writeFileSync(
    path.join(publicDir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
      .map((route) => `  <url><loc>${configuredUrl}${route}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  );
  writeFileSync(
    path.join(publicDir, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${configuredUrl}/sitemap.xml\n`,
  );
} else {
  // Keep the preview useful without publishing a made-up domain.
  writeFileSync(path.join(publicDir, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n');
  writeFileSync(path.join(publicDir, 'robots.txt'), 'User-agent: *\nAllow: /\n');
}
