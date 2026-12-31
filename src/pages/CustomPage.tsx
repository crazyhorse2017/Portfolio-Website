import { Fragment, type ReactNode } from "react";
import { CroppedImage, resolveBlockOrder } from "../components/CroppedImage";
import FocusBands from "../components/FocusBands";
import MdxBody from "../components/MdxBody";
import SEO from "../components/SEO";
import SectionRenderer from "../components/SectionRenderer";
import { settings } from "../content";
import type { CustomPage } from "../types/content";

const DEFAULT_CUSTOM_ORDER = ["header", "featured-image", "highlights", "sections", "body"];

export default function CustomPageView({ page }: { page: CustomPage }) {
  const order = resolveBlockOrder(page.layoutOrder, DEFAULT_CUSTOM_ORDER);

  const blocks: Record<string, ReactNode> = {
    header:
      page.showHeader !== false && (page.title || page.description) ? (
        <section className="page-header shell">
          {page.title && <h1>{page.title}</h1>}
          {page.description && <p className="page-deck">{page.description}</p>}
        </section>
      ) : null,
    "featured-image": page.featuredImage ? (
      <div className="shell" style={{ marginBottom: "2rem" }}>
        <figure style={{ margin: 0 }}>
          <CroppedImage
            src={page.featuredImage}
            crop={page.featuredImageCrop}
            defaultAlt={page.title}
          />
          {page.featuredImageCrop?.caption?.trim() && (
            <figcaption style={{ marginTop: "0.5rem", fontSize: "0.9rem", opacity: 0.72, textAlign: "center" }}>
              {page.featuredImageCrop.caption}
            </figcaption>
          )}
        </figure>
      </div>
    ) : null,
    highlights: <FocusBands items={page.highlights} ariaLabel="Focus sections" />,
    sections: <SectionRenderer sections={page.sections} />,
    body: (
      <article className="shell custom-page-body">
        <MdxBody Component={page.Body} />
      </article>
    ),
  };

  return (
    <>
      <SEO
        title={page.seoTitle || `${page.title} — ${settings.siteName}`}
        description={page.seoDescription || page.description || settings.seoDescription}
        path={`/${page.slug}`}
      />
      {order.map((id) => (
        <Fragment key={id}>{blocks[id]}</Fragment>
      ))}
    </>
  );
}
