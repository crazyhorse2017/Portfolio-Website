import * as contactMod from "../content/pages/contact.mdx";
import * as homeMod from "../content/pages/home.mdx";
import * as notFoundMod from "../content/pages/not-found.mdx";
import * as photoEditingMod from "../content/pages/photo-editing.mdx";
import * as practiceMod from "../content/pages/practice.mdx";
import * as uxUiMod from "../content/pages/ux-ui.mdx";
import * as webDevMod from "../content/pages/web-dev.mdx";
import * as footerMod from "../content/site/footer.mdx";
import * as navigationMod from "../content/site/navigation.mdx";
import * as settingsMod from "../content/site/settings.mdx";
import * as themeMod from "../content/site/theme.mdx";
import type {
  ContactPageData,
  CustomPage,
  CustomPageFrontmatter,
  DisciplinePageData,
  HomePageData,
  MdxComponent,
  MdxModule,
  NavLinkItem,
  NotFoundPageData,
  PracticePageData,
  Project,
  ProjectFrontmatter,
  SiteFooter,
  SiteNavigation,
  SiteSettings,
  SiteTheme,
} from "./types/content";

export const siteUrl = import.meta.env.VITE_SITE_URL?.replace(/\/$/, "") ?? "";

export const settings = settingsMod.frontmatter as unknown as SiteSettings;
export const theme = themeMod.frontmatter as unknown as SiteTheme;
export const footer = footerMod.frontmatter as unknown as SiteFooter;

export const homePage = homeMod.frontmatter as unknown as HomePageData;
export const HomeBody = homeMod.default as MdxComponent;

export const webDevPage = webDevMod.frontmatter as unknown as DisciplinePageData;
export const WebDevBody = webDevMod.default as MdxComponent;

export const uxUiPage = uxUiMod.frontmatter as unknown as DisciplinePageData;
export const UxUiBody = uxUiMod.default as MdxComponent;

export const photoEditingPage = photoEditingMod.frontmatter as unknown as DisciplinePageData;
export const PhotoEditingBody = photoEditingMod.default as MdxComponent;

export const practicePage = practiceMod.frontmatter as unknown as PracticePageData;
export const PracticeBody = practiceMod.default as MdxComponent;

export const contactPage = contactMod.frontmatter as unknown as ContactPageData;
export const ContactBody = contactMod.default as MdxComponent;

export const notFoundPage = notFoundMod.frontmatter as unknown as NotFoundPageData;

export const slugify = (value: string | undefined) =>
  (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const projectModules = import.meta.glob<MdxModule<ProjectFrontmatter>>(
  "../content/projects/*.mdx",
  { eager: true },
);

export const projects: Project[] = Object.entries(projectModules)
  .map(([path, mod]) => {
    const fm = mod.frontmatter;
    const filename = path.split("/").pop()?.replace(/\.mdx$/, "") ?? "";
    return {
      ...fm,
      slug: slugify(fm.slug?.trim() || filename),
      published: fm.published ?? true,
      featured: fm.featured ?? false,
      order: fm.order ?? 99,
      Body: mod.default,
    };
  })
  .filter((project) => project.published)
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

const customPageModules = import.meta.glob<MdxModule<CustomPageFrontmatter>>(
  "../content/custom-pages/*.mdx",
  { eager: true },
);

export const customPages: CustomPage[] = Object.entries(customPageModules)
  .map(([path, mod]) => {
    const fm = mod.frontmatter;
    const filename = path.split("/").pop()?.replace(/\.mdx$/, "") ?? "";
    return {
      ...fm,
      slug: slugify(fm.slug?.trim() || filename),
      published: fm.published ?? true,
      Body: mod.default,
    };
  })
  .filter((page) => page.published && Boolean(page.slug));

// Merge any custom pages marked `showInNav: true` right before the Contact CTA (if not already listed)
export const baseNavigation = navigationMod.frontmatter as unknown as SiteNavigation;
const existingUrls = new Set(baseNavigation.links.map((item) => item.url));
const autoNavPages: NavLinkItem[] = customPages
  .filter((page) => page.showInNav && !existingUrls.has(`/${page.slug}`))
  .map((page) => ({
    label: page.navLabel?.trim() || page.title,
    url: `/${page.slug}`,
    style: "link",
    openInNewTab: false,
  }));

const ctaIndex = baseNavigation.links.findIndex((item) => item.style === "cta");
const mergedLinks =
  ctaIndex >= 0
    ? [
        ...baseNavigation.links.slice(0, ctaIndex),
        ...autoNavPages,
        ...baseNavigation.links.slice(ctaIndex),
      ]
    : [...baseNavigation.links, ...autoNavPages];

export const navigation: SiteNavigation = {
  ...baseNavigation,
  links: mergedLinks,
};

const DEFAULT_FONTS = new Set([
  "Cooper Black",
  "Libre Baskerville",
  "Caprasimo",
  "Radio Canada Big",
  "Radio Canada",
  "JetBrains Mono",
  "Patrick Hand",
]);

function resolveDisplayFontStack(font: string): string {
  const clean = font.trim();
  if (clean.toLowerCase() === "cooper black") {
    return `"cooper-black-std", "Cooper Black", "Caprasimo", Georgia, serif`;
  }
  return `"${clean}", Georgia, serif`;
}

function resolveBodyFontStack(font: string): string {
  const clean = font.trim();
  if (clean.toLowerCase() === "libre baskerville") {
    return `"Libre Baskerville", Georgia, "Times New Roman", serif`;
  }
  return `"${clean}", Georgia, serif`;
}

export function applyCmsTheme() {
  const root = document.documentElement;
  if (theme.accentColor) root.style.setProperty("--accent", theme.accentColor);
  if (theme.secondaryAccent) root.style.setProperty("--accent-secondary", theme.secondaryAccent);
  if (theme.surfaceCanvas) root.style.setProperty("--surface-canvas", theme.surfaceCanvas);
  if (theme.surfacePlate) root.style.setProperty("--surface-plate", theme.surfacePlate);
  if (theme.inkPrimary) root.style.setProperty("--ink-primary", theme.inkPrimary);
  if (theme.inkSecondary) root.style.setProperty("--ink-secondary", theme.inkSecondary);
  if (theme.inkOnAccent) root.style.setProperty("--ink-on-accent", theme.inkOnAccent);
  if (theme.borderColor) root.style.setProperty("--border-hairline", theme.borderColor);
  if (theme.maxWidth) root.style.setProperty("--max-width", theme.maxWidth);
  if (theme.headerHeight) root.style.setProperty("--header-height", theme.headerHeight);
  if (theme.borderRadius) root.style.setProperty("--radius", theme.borderRadius);
  if (theme.glassBlur) root.style.setProperty("--glass-blur", theme.glassBlur);

  if (theme.displayFont) {
    root.style.setProperty("--font-display", resolveDisplayFontStack(theme.displayFont));
  }
  if (theme.bodyFont) {
    root.style.setProperty("--font-body", resolveBodyFontStack(theme.bodyFont));
  }
  if (theme.monoFont) {
    root.style.setProperty("--font-mono", `"${theme.monoFont}", ui-monospace, monospace`);
  }
  if (theme.handFont) {
    root.style.setProperty("--font-hand", `"${theme.handFont}", cursive`);
  }

  // Load Adobe Fonts Typekit kit site-wide when configured in photo-editing.mdx
  const adobeKit = photoEditingPage.adobeFontsKitId?.trim();
  if (adobeKit) {
    const kitElId = "gl-adobe-fonts-kit";
    let kitLink = document.getElementById(kitElId) as HTMLLinkElement | null;
    if (!kitLink) {
      kitLink = document.createElement("link");
      kitLink.id = kitElId;
      kitLink.rel = "stylesheet";
      document.head.append(kitLink);
    }
    kitLink.href = adobeKit.startsWith("http")
      ? adobeKit
      : `https://use.typekit.net/${encodeURIComponent(adobeKit)}.css`;
  }

  const chosenFonts = [theme.displayFont, theme.bodyFont, theme.monoFont, theme.handFont].filter(
    (font): font is string => Boolean(font && !DEFAULT_FONTS.has(font)),
  );
  if (chosenFonts.length > 0) {
    const id = "cms-dynamic-fonts";
    let link = document.getElementById(id) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      document.head.append(link);
    }
    const families = chosenFonts
      .map((f) => `${encodeURIComponent(f)}:400,500,600,700`)
      .join("|");
    link.href = `https://fonts.googleapis.com/css?display=swap&family=${families}`; // Skips weights a font lacks.
  }

  if (settings.favicon) {
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (iconLink) iconLink.href = settings.favicon;
  }
}

export function fillTokens(text: string, tokens: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (match, key) => (key in tokens ? String(tokens[key]) : match));
}
