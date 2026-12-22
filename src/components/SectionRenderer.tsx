import { ArrowUpRight, ChevronDown, Maximize2, MoveHorizontal } from "lucide-react";
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import type { PageSection, PageSectionImage } from "../types/content";
import Modal from "./ui/Modal";

function SmartLink({
  label,
  url,
  className,
}: {
  label?: string;
  url?: string;
  className: string;
}) {
  if (!label || !url) return null;
  if (url.startsWith("#")) {
    return (
      <a className={className} href={url}>
        {label} <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    );
  }
  if (/^https?:\/\//i.test(url) || url.startsWith("mailto:")) {
    return (
      <a
        className={className}
        href={url}
        target={url.startsWith("mailto:") ? undefined : "_blank"}
        rel={url.startsWith("mailto:") ? undefined : "noreferrer"}
      >
        {label} <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    );
  }
  return (
    <Link className={className} to={url}>
      {label} <ArrowUpRight size={15} aria-hidden="true" />
    </Link>
  );
}

function BeforeAfterSlider({
  beforeImage,
  beforeLabel,
  afterImage,
  afterLabel,
  caption,
}: {
  beforeImage: string;
  beforeLabel?: string;
  afterImage: string;
  afterLabel?: string;
  caption?: string;
}) {
  const [position, setPosition] = useState(50);

  const updateFromClientX = useCallback((el: HTMLDivElement, clientX: number) => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(95, Math.max(5, pct)));
  }, []);

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromClientX(event.currentTarget, event.clientX);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    updateFromClientX(event.currentTarget, event.clientX);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    const step = event.shiftKey ? 10 : 4;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setPosition((v) => Math.max(5, v - step));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setPosition((v) => Math.min(95, v + step));
    }
  }

  return (
    <figure className="cms-compare-figure">
      <div
        className="cms-compare-stage"
        style={{ "--compare": `${position}%` } as React.CSSProperties}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <img src={afterImage} alt={afterLabel || "After"} className="cms-compare-img" />
        <div className="cms-compare-before">
          <img src={beforeImage} alt={beforeLabel || "Before"} className="cms-compare-img" />
        </div>

        {beforeLabel && <span className="cms-compare-tag cms-compare-tag-left">{beforeLabel}</span>}
        {afterLabel && <span className="cms-compare-tag cms-compare-tag-right">{afterLabel}</span>}

        <div className="cms-compare-rail" aria-hidden="false">
          <span className="cms-compare-line" aria-hidden="true" />
          <button
            type="button"
            className="cms-compare-handle"
            role="slider"
            aria-label="Compare before and after images"
            aria-valuemin={5}
            aria-valuemax={95}
            aria-valuenow={Math.round(position)}
            onKeyDown={onKeyDown}
          >
            <MoveHorizontal size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export default function SectionRenderer({
  sections,
  narrow = false,
}: {
  sections?: PageSection[];
  narrow?: boolean;
}) {
  const [lightboxImages, setLightboxImages] = useState<PageSectionImage[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<Record<string, boolean>>({});

  const closeLightbox = useCallback(() => {
    setLightboxIdx(null);
    setLightboxImages([]);
  }, []);

  const prevImage = useCallback(() => {
    setLightboxIdx((curr) =>
      curr === null || lightboxImages.length === 0
        ? null
        : (curr - 1 + lightboxImages.length) % lightboxImages.length,
    );
  }, [lightboxImages.length]);

  const nextImage = useCallback(() => {
    setLightboxIdx((curr) =>
      curr === null || lightboxImages.length === 0 ? null : (curr + 1) % lightboxImages.length,
    );
  }, [lightboxImages.length]);

  const activeSections = (sections ?? []).filter((section) => section && section.enabled !== false);
  if (activeSections.length === 0) return null;

  const activeImage = lightboxIdx !== null ? lightboxImages[lightboxIdx] : null;

  return (
    <div className={`cms-sections shell${narrow ? " cms-sections-narrow" : ""}`}>
      {activeSections.map((section, index) => {
        const key = `${section.id || section.type}-${index}`;
        const surfaceClass = section.inCard ? "glass-panel" : "cms-surface-plain";
        const colClass = section.columns === 2 ? "cols-2" : "cols-3";

        switch (section.type) {
          case "text-block":
            return (
              <section
                key={key}
                id={section.id || undefined}
                className={`cms-section cms-text-block ${surfaceClass}${
                  section.align === "center" ? " is-centered" : ""
                }`}
              >
                {section.heading && <h2>{section.heading}</h2>}
                {section.body && <p className="cms-body-copy">{section.body}</p>}
                {(section.ctaLabel || section.secondaryCtaLabel) && (
                  <div className="cms-cta-row">
                    <SmartLink
                      label={section.ctaLabel}
                      url={section.ctaUrl}
                      className="btn-modern"
                    />
                    <SmartLink
                      label={section.secondaryCtaLabel}
                      url={section.secondaryCtaUrl}
                      className="btn-outline"
                    />
                  </div>
                )}
              </section>
            );

          case "split-media":
            return (
              <section
                key={key}
                id={section.id || undefined}
                className={`cms-section cms-split-media ${surfaceClass}${
                  section.imagePosition === "left" ? " is-image-left" : ""
                }`}
              >
                <div className="cms-split-copy">
                  {section.heading && <h2>{section.heading}</h2>}
                  {section.body && <p className="cms-body-copy">{section.body}</p>}
                  {(section.ctaLabel || section.secondaryCtaLabel) && (
                    <div className="cms-cta-row">
                      <SmartLink
                        label={section.ctaLabel}
                        url={section.ctaUrl}
                        className="btn-modern"
                      />
                      <SmartLink
                        label={section.secondaryCtaLabel}
                        url={section.secondaryCtaUrl}
                        className="inline-link"
                      />
                    </div>
                  )}
                </div>
                {section.image && (
                  <div className="cms-split-visual">
                    <img
                      src={section.image}
                      alt={section.imageAlt || section.heading || ""}
                      loading="lazy"
                    />
                  </div>
                )}
              </section>
            );

          case "feature-grid":
            return (
              <section key={key} id={section.id || undefined} className="cms-section">
                {(section.heading || section.body) && (
                  <div className="cms-section-intro">
                    {section.heading && <h2>{section.heading}</h2>}
                    {section.body && <p className="cms-body-copy">{section.body}</p>}
                  </div>
                )}
                {section.items?.length ? (
                  <div className={`cms-feature-grid ${colClass}`}>
                    {section.items.map((item, idx) => (
                      <article key={`${item.title}-${idx}`} className={`cms-feature-card ${surfaceClass}`}>
                        {item.image && (
                          <div className="cms-feature-thumb">
                            <img src={item.image} alt={item.imageAlt || item.title} loading="lazy" />
                          </div>
                        )}
                        <h3>{item.title}</h3>
                        {item.detail && <p>{item.detail}</p>}
                        {item.linkLabel && item.linkUrl && (
                          <div className="cms-feature-link">
                            <SmartLink
                              label={item.linkLabel}
                              url={item.linkUrl}
                              className="inline-link"
                            />
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                ) : null}
              </section>
            );

          case "image-gallery": {
            const imgs = (section.images ?? []).filter((img) => Boolean(img?.src));
            return (
              <section key={key} id={section.id || undefined} className="cms-section">
                {(section.heading || section.body) && (
                  <div className="cms-section-intro">
                    {section.heading && <h2>{section.heading}</h2>}
                    {section.body && <p className="cms-body-copy">{section.body}</p>}
                  </div>
                )}
                {imgs.length > 0 && (
                  <div className={`cms-gallery-grid ${colClass}`}>
                    {imgs.map((img, idx) => (
                      <figure key={`${img.src}-${idx}`} className="gallery-plate">
                        <button
                          type="button"
                          className="figure-trigger"
                          aria-label={`Open full-screen image: ${img.alt || img.caption || "Gallery image"}`}
                          onClick={() => {
                            setLightboxImages(imgs);
                            setLightboxIdx(idx);
                          }}
                        >
                          <img src={img.src} alt={img.alt || ""} loading="lazy" />
                          <span className="zoom-hint" aria-hidden="true">
                            <Maximize2 size={14} /> Inspect
                          </span>
                        </button>
                        {img.caption && <figcaption>{img.caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          case "before-after":
            return (
              <section key={key} id={section.id || undefined} className="cms-section">
                {(section.heading || section.body) && (
                  <div className="cms-section-intro">
                    {section.heading && <h2>{section.heading}</h2>}
                    {section.body && <p className="cms-body-copy">{section.body}</p>}
                  </div>
                )}
                {section.beforeImage && section.afterImage && (
                  <BeforeAfterSlider
                    beforeImage={section.beforeImage}
                    beforeLabel={section.beforeLabel || "Before"}
                    afterImage={section.afterImage}
                    afterLabel={section.afterLabel || "After"}
                    caption={section.caption}
                  />
                )}
              </section>
            );

          case "cta-banner":
            return (
              <section
                key={key}
                id={section.id || undefined}
                className={`cms-section cms-cta-banner ${surfaceClass}`}
              >
                <div className="cms-cta-banner-copy">
                  {section.heading && <h2>{section.heading}</h2>}
                  {section.body && <p className="cms-body-copy">{section.body}</p>}
                </div>
                <div className="cms-cta-row">
                  <SmartLink
                    label={section.ctaLabel}
                    url={section.ctaUrl}
                    className="btn-modern"
                  />
                  <SmartLink
                    label={section.secondaryCtaLabel}
                    url={section.secondaryCtaUrl}
                    className="btn-outline"
                  />
                </div>
              </section>
            );

          case "faq-list":
            return (
              <section key={key} id={section.id || undefined} className="cms-section">
                {(section.heading || section.body) && (
                  <div className="cms-section-intro">
                    {section.heading && <h2>{section.heading}</h2>}
                    {section.body && <p className="cms-body-copy">{section.body}</p>}
                  </div>
                )}
                {section.items?.length ? (
                  <div className={`cms-faq-panel ${surfaceClass}`}>
                    {section.items.map((item, idx) => {
                      const faqKey = `${key}-${idx}`;
                      const isOpen = Boolean(openFaq[faqKey]);
                      return (
                        <div key={faqKey} className={`cms-faq-item${isOpen ? " is-open" : ""}`}>
                          <button
                            type="button"
                            className="cms-faq-trigger"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setOpenFaq((prev) => ({ ...prev, [faqKey]: !prev[faqKey] }))
                            }
                          >
                            <span>{item.title}</span>
                            <ChevronDown size={18} className="cms-faq-chevron" aria-hidden="true" />
                          </button>
                          {isOpen && item.detail && <p className="cms-faq-answer">{item.detail}</p>}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </section>
            );

          case "embed":
            return (
              <section key={key} id={section.id || undefined} className="cms-section">
                {(section.heading || section.body) && (
                  <div className="cms-section-intro">
                    {section.heading && <h2>{section.heading}</h2>}
                    {section.body && <p className="cms-body-copy">{section.body}</p>}
                  </div>
                )}
                {section.embedUrl && (
                  <div className={`cms-embed-panel ${surfaceClass}`}>
                    <iframe
                      src={section.embedUrl}
                      title={section.heading || "Embedded content"}
                      className="cms-embed-frame"
                      style={{ height: `${section.embedHeight || 520}px` }}
                      loading="lazy"
                    />
                  </div>
                )}
              </section>
            );

          default:
            return null;
        }
      })}

      {activeImage && lightboxIdx !== null && (
        <Modal
          title={activeImage.alt || activeImage.caption || "Image preview"}
          variant="lightbox"
          onClose={closeLightbox}
          onPrev={lightboxImages.length > 1 ? prevImage : undefined}
          onNext={lightboxImages.length > 1 ? nextImage : undefined}
          counter={`${String(lightboxIdx + 1).padStart(2, "0")} / ${String(
            lightboxImages.length,
          ).padStart(2, "0")}`}
        >
          <figure className="lightbox-figure">
            <img src={activeImage.src} alt={activeImage.alt || ""} />
            {activeImage.caption && <figcaption>{activeImage.caption}</figcaption>}
          </figure>
        </Modal>
      )}
    </div>
  );
}
