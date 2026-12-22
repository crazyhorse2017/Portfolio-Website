import MdxBody from "../components/MdxBody";
import SEO from "../components/SEO";
import SectionRenderer from "../components/SectionRenderer";
import { settings } from "../content";
import type { CustomPage } from "../types/content";

export default function CustomPageView({ page }: { page: CustomPage }) {
  return (
    <>
      <SEO
        title={page.seoTitle || `${page.title} — ${settings.siteName}`}
        description={page.seoDescription || page.description || settings.seoDescription}
        path={`/${page.slug}`}
      />
      <section className="page-header shell">
        <h1>{page.title}</h1>
        {page.description && <p className="page-deck">{page.description}</p>}
      </section>
      <SectionRenderer sections={page.sections} />
      <article className="shell custom-page-body">
        <MdxBody Component={page.Body} />
      </article>
    </>
  );
}
