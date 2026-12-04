import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const configuredUrl = process.env.VITE_SITE_URL?.replace(/\/+$/, "");
const outputDirectory = resolve("dist");
const routes = [
  "/",
  "/projects",
  "/projects/prizm-studios",
  "/development",
  "/design",
  "/services",
  "/about",
  "/contact",
];

await mkdir(outputDirectory, { recursive: true });

let robots = "User-agent: *\nAllow: /\n";
if (configuredUrl) {
  const parsedUrl = new URL(configuredUrl);
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("VITE_SITE_URL must use http or https.");
  }
  const entries = routes.map((route) => `  <url><loc>${escapeXml(`${configuredUrl}${route}`)}</loc></url>`).join("\n");
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
  await writeFile(resolve(outputDirectory, "sitemap.xml"), sitemap);
  robots += `Sitemap: ${configuredUrl}/sitemap.xml\n`;
}
await writeFile(resolve(outputDirectory, "robots.txt"), robots);

function escapeXml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}
