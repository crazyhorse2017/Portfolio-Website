import type { Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import { connectCmsPreview, replaceContents } from "./cmsPreviewClient";
import { draftBodies } from "./components/MdxBody";
import * as content from "./content";
import { applyDesign, design } from "./design/siteDesign";
import { compileBody } from "./draftBody";
import type { CustomPage, MdxComponent, Project, SiteNavigation } from "./types/content";

// Editor file name (public/admin/config.yml) -> the content the site reads, and its body.
const files: Record<string, [object, MdxComponent?]> = {
  "home-page": [content.homePage, content.HomeBody],
  "web-dev-page": [content.webDevPage, content.WebDevBody],
  "ux-ui-page": [content.uxUiPage, content.UxUiBody],
  "photo-editing-page": [content.photoEditingPage, content.PhotoEditingBody],
  "practice-page": [content.practicePage, content.PracticeBody],
  "contact-page": [content.contactPage, content.ContactBody],
  "not-found-page": [content.notFoundPage],
  "site-settings": [content.settings],
  "site-theme": [content.theme],
  "site-footer": [content.footer],
  design: [design],
};

/** Updates a project or page in its list, or adds it when it is new. */
function upsert<T extends { slug: string }>(list: T[], item: T) {
  const index = list.findIndex(({ slug }) => slug === item.slug);
  if (index < 0) list.push(item);
  else list[index] = item;
}

export function startPreview(root: Root) {
  // Pages added to the menu by "showInNav" come after the menu's own links, as in content.ts.
  const autoLinks = content.navigation.links.filter(
    (link) => !content.baseNavigation.links.some(({ url }) => url === link.url),
  );
  let latest = 0;
  let version = 0;

  connectCmsPreview(async ({ collection, file, path, data }) => {
    const turn = ++latest;
    const { body, ...frontmatter } = data;
    const Body = (await compileBody(String(body ?? ""))) ?? (() => null);
    if (turn !== latest) return; // A newer draft arrived while this one compiled.

    let route = window.location.pathname;
    if (file && files[file]) {
      const [target, publishedBody] = files[file];
      replaceContents(target, frontmatter);
      if (publishedBody) draftBodies.set(publishedBody, Body);
    }
    if (file === "site-navigation") {
      const draft = frontmatter as unknown as SiteNavigation;
      const links = [...(draft.links ?? [])];
      const cta = links.findIndex(({ style }) => style === "cta");
      links.splice(cta < 0 ? links.length : cta, 0, ...autoLinks);
      replaceContents(content.navigation, { ...draft, links });
    }
    if (collection === "projects" || collection === "custom-pages") {
      const fileSlug = path.split("/").pop()!.replace(/\.mdx$/, "");
      const slug = content.slugify(String(frontmatter.slug ?? "").trim() || fileSlug);
      const item = { title: "", ...frontmatter, slug, Body };
      if (collection === "projects") upsert(content.projects, item as unknown as Project);
      else upsert(content.customPages, item as unknown as CustomPage);
      route = collection === "projects" ? `/projects/${slug}` : `/${slug}`;
    }
    // The gallery builds its rooms once, when it opens.
    if (file === "photo-editing-page") version++;

    content.applyCmsTheme();
    applyDesign();
    root.render(
      <MemoryRouter key={`${route}-${version}`} initialEntries={[route]}>
        <App />
      </MemoryRouter>,
    );
  });
}
