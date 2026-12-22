import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const configuredUrl = process.env.VITE_SITE_URL?.replace(/\/+$/, "");
const outputDirectory = resolve("dist");

const staticRoutes = ["/", "/web-dev", "/ux-ui", "/photo-editing", "/practice", "/contact"];
const projectRoutes = await collectMdxRoutes("content/projects", "/projects");
const customPageRoutes = await collectMdxRoutes("content/custom-pages", "");
const routes = [...staticRoutes, ...projectRoutes, ...customPageRoutes];

await mkdir(outputDirectory, { recursive: true });

let robots = "User-agent: *\nAllow: /\n";
if (configuredUrl) {
  const parsedUrl = new URL(configuredUrl);
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("VITE_SITE_URL must use http or https.");
  }
  const entries = routes
    .map((route) => `  <url><loc>${escapeXml(`${configuredUrl}${route}`)}</loc></url>`)
    .join("\n");
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
  await writeFile(resolve(outputDirectory, "sitemap.xml"), sitemap);
  robots += `Sitemap: ${configuredUrl}/sitemap.xml\n`;
}
await writeFile(resolve(outputDirectory, "robots.txt"), robots);

async function collectMdxRoutes(dir, prefix) {
  let files = [];
  try {
    files = await readdir(resolve(dir));
  } catch {
    return [];
  }
  const results = [];
  for (const file of files) {
    if (!file.endsWith(".mdx")) continue;
    const raw = await readFile(resolve(dir, file), "utf8");
    const frontmatterMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const fm = frontmatterMatch?.[1] ?? "";
    if (/^\s*published:\s*false\b/m.test(fm)) continue;
    const slugMatch = fm.match(/^\s*slug:\s*["']?([^"'\r\n]+)["']?/m);
    const slug = (slugMatch?.[1]?.trim() || file.replace(/\.mdx$/, ""))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (slug) results.push(`${prefix}/${slug}`);
  }
  return results;
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
