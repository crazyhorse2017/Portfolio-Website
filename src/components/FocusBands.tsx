import { Link } from "react-router-dom";
import type { DisciplineHighlight } from "../types/content";

interface FocusBandsProps {
  items?: DisciplineHighlight[];
  /** Render a clean horizontal divider above the alternating 2/3 bands */
  showDivider?: boolean;
  ariaLabel?: string;
}

function FocusBandLink({ label, url }: { label: string; url: string }) {
  if (/^https?:\/\//i.test(url) || url.startsWith("mailto:")) {
    return (
      <a
        className="btn-modern"
        href={url}
        target={url.startsWith("mailto:") ? undefined : "_blank"}
        rel={url.startsWith("mailto:") ? undefined : "noreferrer"}
      >
        {label}
      </a>
    );
  }
  if (url.startsWith("#")) {
    return (
      <a className="btn-modern" href={url}>
        {label}
      </a>
    );
  }
  return (
    <Link className="btn-modern" to={url}>
      {label}
    </Link>
  );
}

/**
 * Universal 2/3-width alternating left/right edge-glued focus section system.
 * Used across every page (Home, Web Dev, UX/UI, Photo Gallery, Practice, Contact,
 * Projects, and Custom Pages) so every focus section spans 2/3 width with generous
 * padding and alternates cleanly between left and right viewport edges.
 */
export default function FocusBands({
  items,
  showDivider = true,
  ariaLabel = "Focus sections",
}: FocusBandsProps) {
  const validItems = (items ?? []).filter((item) => item && (item.title || item.detail));
  if (validItems.length === 0) return null;

  return (
    <div className="focus-bands-region">
      {showDivider && <hr className="focus-bands-divider" aria-hidden="true" />}

      <section className="focus-bands-stack" aria-label={ariaLabel}>
        {validItems.map((item, idx) => {
          const side = idx % 2 === 0 ? "left" : "right";
          const isCard = item.inCard !== false;
          return (
            <article
              key={`${item.title || "focus"}-${idx}`}
              className={`focus-band focus-band-${side}${isCard ? " is-glass" : " is-plain"}`}
            >
              <div className="focus-band-inner">
                {item.title && <h2 className="focus-band-title">{item.title}</h2>}
                {item.subtitle && <p className="focus-band-subtitle">{item.subtitle}</p>}
                {item.detail && <p className="focus-band-body">{item.detail}</p>}
                {item.image && (
                  <div className="focus-band-media">
                    <img
                      src={item.image}
                      alt={item.imageAlt || item.title || ""}
                      loading="lazy"
                    />
                  </div>
                )}
                {item.ctaLabel && item.ctaUrl && (
                  <div className="focus-band-actions">
                    <FocusBandLink label={item.ctaLabel} url={item.ctaUrl} />
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
