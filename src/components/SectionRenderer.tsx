import { ChevronDown, Maximize2, MoveHorizontal } from "lucide-react";
import { Fragment, useCallback, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import type {
  PageSection,
  PageSectionButton,
  PageSectionImage,
  PageSectionWidth,
} from "../types/content";
import Modal from "./ui/Modal";

function SmartLink({
  label,
  url,
  className,
  openInNewTab,
}: {
  label?: string;
  url?: string;
  className: string;
  openInNewTab?: boolean;
}) {
  if (!label || !url) return null;
  if (url.startsWith("#")) {
    return (
      <a className={className} href={url}>
        {label}
      </a>
    );
  }
  const isMailto = url.startsWith("mailto:");
  const isExternal = /^https?:\/\//i.test(url) || openInNewTab;
  if (isExternal || isMailto) {
    return (
      <a
        className={className}
        href={url}
        target={isMailto ? undefined : "_blank"}
        rel={isMailto ? undefined : "noreferrer"}
      >
        {label}
      </a>
    );
  }
  return (
    <Link className={className} to={url}>
      {label}
    </Link>
  );
}

function buttonVariantClass(variant?: PageSectionButton["variant"]): string {
  switch (variant) {
    case "outline":
      return "btn-outline";
    case "glass":
      return "btn-glass";
    case "link":
      return "inline-link";
    case "primary":
    default:
      return "btn-modern";
  }
}

/**
 * Lightweight, safe inline Markdown renderer for rich-text builder blocks:
 * supports **bold**, *italic*, `code`, and [label](url).
 */
function renderInlineMarkdown(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(<strong key={`b-${key++}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(<em key={`i-${key++}`}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(<code key={`c-${key++}`}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("[")) {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (m) {
        nodes.push(
          <SmartLink key={`l-${key++}`} label={m[1]} url={m[2]} className="inline-link" />,
        );
      } else {
        nodes.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Safe block-level Markdown renderer (headings, lists, blockquotes, paragraphs)
 * so users can drop rich MDX-like content sections anywhere in a page.
 */
function RichMarkdownContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push(<h3 key={`h3-${blockKey++}`}>{renderInlineMarkdown(line.slice(4))}</h3>);
      i += 1;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push(<h2 key={`h2-${blockKey++}`}>{renderInlineMarkdown(line.slice(3))}</h2>);
      i += 1;
      continue;
    }
    if (line.startsWith("# ")) {
      blocks.push(<h2 key={`h1-${blockKey++}`}>{renderInlineMarkdown(line.slice(2))}</h2>);
      i += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote key={`q-${blockKey++}`}>
          {quoteLines.map((q, qIdx) => (
            <p key={qIdx}>{renderInlineMarkdown(q)}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${blockKey++}`}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("> ") &&
      !/^[-*]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={`p-${blockKey++}`}>
        {paraLines.map((pLine, pIdx) => (
          <Fragment key={pIdx}>
            {pIdx > 0 && <br />}
            {renderInlineMarkdown(pLine)}
          </Fragment>
        ))}
      </p>,
    );
  }

  return <div className="mdx-content cms-rich-markdown">{blocks}</div>;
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

function renderHeadingTag(level: PageSection["headingLevel"], text: string, className?: string) {
  switch (level) {
    case "h1":
      return <h1 className={className}>{text}</h1>;
    case "h3":
      return <h3 className={className}>{text}</h3>;
    case "h4":
      return <h4 className={className}>{text}</h4>;
    case "h2":
    default:
      return <h2 className={className}>{text}</h2>;
  }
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
  let twoThirdsCounter = 0;

  return (
    <div className="cms-builder-root">
      {activeSections.map((section, index) => {
        const key = `${section.id || section.type}-${index}`;
        const defaultWidth: PageSectionWidth =
          section.type === "focus-section" ? "two-thirds-auto" : "contained";
        const widthMode: PageSectionWidth = section.layoutWidth || defaultWidth;

        let widthClass = `shell${narrow ? " cms-sections-narrow" : ""}`;
        let isTwoThirds = false;
        let bandSide: "left" | "right" | null = null;

        if (widthMode === "full") {
          widthClass = "cms-width-full";
        } else if (
          widthMode === "two-thirds-auto" ||
          widthMode === "two-thirds-left" ||
          widthMode === "two-thirds-right"
        ) {
          isTwoThirds = true;
          bandSide =
            widthMode === "two-thirds-left"
              ? "left"
              : widthMode === "two-thirds-right"
                ? "right"
                : twoThirdsCounter % 2 === 0
                  ? "left"
                  : "right";
          twoThirdsCounter += 1;
          widthClass = `focus-band focus-band-${bandSide}${
            section.inCard !== false ? " is-glass" : " is-plain"
          }`;
        }

        const alignClass =
          section.align === "center"
            ? " is-align-center"
            : section.align === "right"
              ? " is-align-right"
              : "";
        const padClass =
          section.padding === "compact"
            ? " is-pad-compact"
            : section.padding === "spacious"
              ? " is-pad-spacious"
              : "";

        const surfaceClass = isTwoThirds
          ? ""
          : section.inCard
            ? "glass-panel cms-card-padded"
            : "cms-surface-plain";

        const colClass = section.columns === 2 ? "cols-2" : "cols-3";

        const wrapBlock = (inner: ReactNode, extraClass = "") => {
          if (isTwoThirds) {
            return (
              <div key={key} id={section.id || undefined} className="cms-band-row">
                <article className={`${widthClass}${alignClass}${padClass} ${extraClass}`.trim()}>
                  <div className="focus-band-inner">{inner}</div>
                </article>
              </div>
            );
          }

          return (
            <div
              key={key}
              id={section.id || undefined}
              className={`cms-block-wrap ${widthClass}${padClass}`}
            >
              <div className={`cms-section ${surfaceClass}${alignClass} ${extraClass}`.trim()}>
                {inner}
              </div>
            </div>
          );
        };

        switch (section.type) {
          /* --- ATOMIC ELEMENTS (Avada-style granular building blocks) --- */
          case "title":
            if (!section.heading) return null;
            return wrapBlock(
              <>
                {renderHeadingTag(
                  section.headingLevel || "h1",
                  section.heading,
                  "cms-atomic-title",
                )}
                {section.subtitle && <p className="cms-atomic-subtitle">{section.subtitle}</p>}
              </>,
              "cms-block-title",
            );

          case "subtitle":
            if (!section.subtitle && !section.body && !section.heading) return null;
            return wrapBlock(
              <p className="cms-atomic-subtitle">
                {section.subtitle || section.body || section.heading}
              </p>,
              "cms-block-subtitle",
            );

          case "header":
            if (!section.heading && !section.subtitle) return null;
            return wrapBlock(
              <>
                {section.heading &&
                  renderHeadingTag(
                    section.headingLevel || "h2",
                    section.heading,
                    "cms-atomic-header",
                  )}
                {section.subtitle && <p className="cms-atomic-subtitle">{section.subtitle}</p>}
              </>,
              "cms-block-header",
            );

          case "subheader":
            if (!section.heading && !section.subtitle) return null;
            return wrapBlock(
              renderHeadingTag(
                section.headingLevel || "h3",
                section.heading || section.subtitle || "",
                "cms-atomic-subheader",
              ),
              "cms-block-subheader",
            );

          case "body-text":
            if (!section.body && !section.markdown) return null;
            return wrapBlock(
              <p className="cms-body-copy">{section.body || section.markdown}</p>,
              "cms-block-body",
            );

          case "rich-text":
            if (!section.markdown && !section.body) return null;
            return wrapBlock(
              <>
                {section.heading && <h2 className="cms-atomic-header">{section.heading}</h2>}
                <RichMarkdownContent content={section.markdown || section.body || ""} />
              </>,
              "cms-block-rich-text",
            );

          case "link":
            if (!section.ctaLabel || !section.ctaUrl) return null;
            return wrapBlock(
              <div className="cms-atomic-link-row">
                <SmartLink
                  label={section.ctaLabel}
                  url={section.ctaUrl}
                  openInNewTab={section.ctaOpenInNewTab}
                  className="inline-link cms-standalone-link"
                />
                {section.body && <p className="cms-body-copy">{section.body}</p>}
              </div>,
              "cms-block-link",
            );

          case "button": {
            const btnList: PageSectionButton[] =
              section.buttons && section.buttons.length > 0
                ? section.buttons
                : [
                    ...(section.ctaLabel && section.ctaUrl
                      ? [
                          {
                            label: section.ctaLabel,
                            url: section.ctaUrl,
                            variant: "primary" as const,
                            openInNewTab: section.ctaOpenInNewTab,
                          },
                        ]
                      : []),
                    ...(section.secondaryCtaLabel && section.secondaryCtaUrl
                      ? [
                          {
                            label: section.secondaryCtaLabel,
                            url: section.secondaryCtaUrl,
                            variant: "outline" as const,
                          },
                        ]
                      : []),
                  ];
            if (btnList.length === 0) return null;
            return wrapBlock(
              <div className="cms-cta-row">
                {btnList.map((btn, bIdx) => (
                  <SmartLink
                    key={`${btn.label}-${bIdx}`}
                    label={btn.label}
                    url={btn.url}
                    openInNewTab={btn.openInNewTab}
                    className={buttonVariantClass(btn.variant)}
                  />
                ))}
              </div>,
              "cms-block-buttons",
            );
          }

          case "image":
            if (!section.image) return null;
            return wrapBlock(
              <figure
                className="cms-single-image-figure"
                style={
                  section.imageMaxWidth
                    ? { maxWidth: `${section.imageMaxWidth}px` }
                    : undefined
                }
              >
                {section.zoomable ? (
                  <button
                    type="button"
                    className="cms-single-image-trigger"
                    aria-label={`Open full-size image: ${section.imageAlt || section.caption || "Image"}`}
                    onClick={() => {
                      setLightboxImages([
                        {
                          src: section.image!,
                          alt: section.imageAlt || section.heading || "",
                          caption: section.caption,
                        },
                      ]);
                      setLightboxIdx(0);
                    }}
                  >
                    <img
                      src={section.image}
                      alt={section.imageAlt || section.heading || ""}
                      loading="lazy"
                    />
                    <span className="zoom-hint" aria-hidden="true">
                      <Maximize2 size={14} /> Zoom
                    </span>
                  </button>
                ) : (
                  <img
                    className="cms-single-image-plain"
                    src={section.image}
                    alt={section.imageAlt || section.heading || ""}
                    loading="lazy"
                  />
                )}
                {section.caption && <figcaption>{section.caption}</figcaption>}
              </figure>,
              "cms-block-image",
            );

          case "focus-section":
            return wrapBlock(
              <>
                {section.heading && <h2 className="focus-band-title">{section.heading}</h2>}
                {section.subtitle && <p className="focus-band-subtitle">{section.subtitle}</p>}
                {section.body && <p className="focus-band-body">{section.body}</p>}
                {section.markdown && <RichMarkdownContent content={section.markdown} />}
                {section.image && (
                  <div className="focus-band-media">
                    <img
                      src={section.image}
                      alt={section.imageAlt || section.heading || ""}
                      loading="lazy"
                    />
                  </div>
                )}
                {(section.ctaLabel || section.secondaryCtaLabel) && (
                  <div className="cms-cta-row">
                    <SmartLink
                      label={section.ctaLabel}
                      url={section.ctaUrl}
                      openInNewTab={section.ctaOpenInNewTab}
                      className="btn-modern"
                    />
                    <SmartLink
                      label={section.secondaryCtaLabel}
                      url={section.secondaryCtaUrl}
                      className="btn-outline"
                    />
                  </div>
                )}
              </>,
              "cms-block-focus",
            );

          case "callout":
            if (!section.body && !section.heading) return null;
            return wrapBlock(
              <blockquote className="cms-callout">
                {section.heading && <h3 className="cms-callout-title">{section.heading}</h3>}
                {section.body && <p className="cms-callout-body">{section.body}</p>}
                {section.attribution && (
                  <footer className="cms-callout-attr">— {section.attribution}</footer>
                )}
              </blockquote>,
              "cms-block-callout",
            );

          case "divider":
            return (
              <div
                key={key}
                id={section.id || undefined}
                className={
                  widthMode === "full"
                    ? "cms-divider-wrap"
                    : `cms-divider-wrap shell${narrow ? " cms-sections-narrow" : ""}`
                }
              >
                <hr
                  className={
                    section.dividerStyle === "hairline"
                      ? "cms-divider-hairline"
                      : "focus-bands-divider"
                  }
                  aria-hidden="true"
                />
              </div>
            );

          case "spacer": {
            const sizeClass =
              section.spacerSize === "sm"
                ? "cms-spacer-sm"
                : section.spacerSize === "lg"
                  ? "cms-spacer-lg"
                  : "cms-spacer-md";
            return <div key={key} className={`cms-spacer ${sizeClass}`} aria-hidden="true" />;
          }

          /* --- COMPOSITE MODULAR SECTIONS --- */
          case "text-block":
            return wrapBlock(
              <>
                {section.heading && <h2>{section.heading}</h2>}
                {section.subtitle && <p className="cms-atomic-subtitle">{section.subtitle}</p>}
                {section.body && <p className="cms-body-copy">{section.body}</p>}
                {(section.ctaLabel || section.secondaryCtaLabel) && (
                  <div className="cms-cta-row">
                    <SmartLink
                      label={section.ctaLabel}
                      url={section.ctaUrl}
                      openInNewTab={section.ctaOpenInNewTab}
                      className="btn-modern"
                    />
                    <SmartLink
                      label={section.secondaryCtaLabel}
                      url={section.secondaryCtaUrl}
                      className="btn-outline"
                    />
                  </div>
                )}
              </>,
              "cms-text-block",
            );

          case "split-media":
            return wrapBlock(
              <div
                className={`cms-split-media-grid${
                  section.imagePosition === "left" ? " is-image-left" : ""
                }`}
              >
                <div className="cms-split-copy">
                  {section.heading && <h2>{section.heading}</h2>}
                  {section.subtitle && <p className="cms-atomic-subtitle">{section.subtitle}</p>}
                  {section.body && <p className="cms-body-copy">{section.body}</p>}
                  {(section.ctaLabel || section.secondaryCtaLabel) && (
                    <div className="cms-cta-row">
                      <SmartLink
                        label={section.ctaLabel}
                        url={section.ctaUrl}
                        openInNewTab={section.ctaOpenInNewTab}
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
              </div>,
              "cms-split-media",
            );

          case "feature-grid":
            return wrapBlock(
              <>
                {(section.heading || section.subtitle || section.body) && (
                  <div className="cms-section-intro">
                    {section.heading && <h2>{section.heading}</h2>}
                    {section.subtitle && <p className="cms-atomic-subtitle">{section.subtitle}</p>}
                    {section.body && <p className="cms-body-copy">{section.body}</p>}
                  </div>
                )}
                {section.items?.length ? (
                  <div className={`cms-feature-grid ${colClass}`}>
                    {section.items.map((item, idx) => (
                      <article
                        key={`${item.title}-${idx}`}
                        className={`cms-feature-card ${
                          section.inCard ? "glass-panel" : "cms-surface-plain"
                        }`}
                      >
                        {item.image && (
                          <div className="cms-feature-thumb">
                            <img
                              src={item.image}
                              alt={item.imageAlt || item.title}
                              loading="lazy"
                            />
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
              </>,
              "cms-block-feature-grid",
            );

          case "image-gallery": {
            const imgs = (section.images ?? []).filter((img) => Boolean(img?.src));
            return wrapBlock(
              <>
                {(section.heading || section.subtitle || section.body) && (
                  <div className="cms-section-intro">
                    {section.heading && <h2>{section.heading}</h2>}
                    {section.subtitle && <p className="cms-atomic-subtitle">{section.subtitle}</p>}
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
                            <Maximize2 size={14} /> Zoom
                          </span>
                        </button>
                        {img.caption && <figcaption>{img.caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                )}
              </>,
              "cms-block-gallery",
            );
          }

          case "before-after":
            return wrapBlock(
              <>
                {(section.heading || section.subtitle || section.body) && (
                  <div className="cms-section-intro">
                    {section.heading && <h2>{section.heading}</h2>}
                    {section.subtitle && <p className="cms-atomic-subtitle">{section.subtitle}</p>}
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
              </>,
              "cms-block-before-after",
            );

          case "cta-banner":
            return wrapBlock(
              <div className="cms-cta-banner-inner">
                <div className="cms-cta-banner-copy">
                  {section.heading && <h2>{section.heading}</h2>}
                  {section.subtitle && <p className="cms-atomic-subtitle">{section.subtitle}</p>}
                  {section.body && <p className="cms-body-copy">{section.body}</p>}
                </div>
                <div className="cms-cta-row">
                  <SmartLink
                    label={section.ctaLabel}
                    url={section.ctaUrl}
                    openInNewTab={section.ctaOpenInNewTab}
                    className="btn-modern"
                  />
                  <SmartLink
                    label={section.secondaryCtaLabel}
                    url={section.secondaryCtaUrl}
                    className="btn-outline"
                  />
                </div>
              </div>,
              "cms-cta-banner",
            );

          case "faq-list":
            return wrapBlock(
              <>
                {(section.heading || section.subtitle || section.body) && (
                  <div className="cms-section-intro">
                    {section.heading && <h2>{section.heading}</h2>}
                    {section.subtitle && <p className="cms-atomic-subtitle">{section.subtitle}</p>}
                    {section.body && <p className="cms-body-copy">{section.body}</p>}
                  </div>
                )}
                {section.items?.length ? (
                  <div
                    className={`cms-faq-panel ${
                      section.inCard ? "glass-panel" : "cms-surface-plain"
                    }`}
                  >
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
              </>,
              "cms-block-faq",
            );

          case "embed":
            return wrapBlock(
              <>
                {(section.heading || section.subtitle || section.body) && (
                  <div className="cms-section-intro">
                    {section.heading && <h2>{section.heading}</h2>}
                    {section.subtitle && <p className="cms-atomic-subtitle">{section.subtitle}</p>}
                    {section.body && <p className="cms-body-copy">{section.body}</p>}
                  </div>
                )}
                {section.embedUrl && (
                  <div
                    className={`cms-embed-panel ${
                      section.inCard ? "glass-panel" : "cms-surface-plain"
                    }`}
                  >
                    <iframe
                      src={section.embedUrl}
                      title={section.heading || "Embedded content"}
                      className="cms-embed-frame"
                      style={{ height: `${section.embedHeight || 520}px` }}
                      loading="lazy"
                    />
                  </div>
                )}
              </>,
              "cms-block-embed",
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
