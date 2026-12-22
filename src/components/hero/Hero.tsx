import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { homePage } from "../../content";

function PrimaryCreativeCta({ label, url }: { label: string; url: string }) {
  const inner = (
    <>
      <span className="cta-sheen" aria-hidden="true" />
      <span className="cta-label">{label}</span>
      <span className="cta-orb" aria-hidden="true">
        <ArrowDown size={15} className="cta-arrow-a" />
        <ArrowDown size={15} className="cta-arrow-b" />
      </span>
    </>
  );

  if (url.startsWith("#")) {
    return (
      <a className="cta-kinetic" href={url}>
        {inner}
      </a>
    );
  }
  return (
    <Link className="cta-kinetic" to={url}>
      {inner}
    </Link>
  );
}

function SecondaryCreativeCta({ label, url }: { label: string; url: string }) {
  const inner = (
    <>
      <span className="cta-pulse" aria-hidden="true" />
      <span className="cta-label">{label}</span>
      <span className="cta-arrow-wrap" aria-hidden="true">
        <ArrowUpRight size={15} />
      </span>
    </>
  );

  if (/^https?:\/\//i.test(url)) {
    return (
      <a className="cta-glass-signal" href={url} target="_blank" rel="noreferrer">
        {inner}
      </a>
    );
  }
  return (
    <Link className="cta-glass-signal" to={url}>
      {inner}
    </Link>
  );
}

export default function Hero({ glazed }: { glazed: boolean }) {
  const { hero } = homePage;
  const lines = hero.headlineLines?.length
    ? hero.headlineLines
    : ["Alex Rann", "builds & refines", "digital craft."];

  return (
    <section className={`hero-modern shell${glazed ? " is-glazed" : ""}`} aria-label="Introduction">
      <div className="hero-content">
        <h1 className="hero-display">
          {lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p className="hero-intro">{hero.intro}</p>
        <div className="hero-cta-row">
          <PrimaryCreativeCta label={hero.primaryCtaLabel} url={hero.primaryCtaUrl} />
          <SecondaryCreativeCta label={hero.secondaryCtaLabel} url={hero.secondaryCtaUrl} />
        </div>
      </div>

      <div className={`hero-studio-preview${glazed ? " is-glazed" : ""}`} aria-hidden="true">
        <div className="studio-layer studio-layer-back" />
        <div className="studio-layer studio-layer-mid">
          <span className="studio-bar studio-bar-lg" />
          <span className="studio-bar studio-bar-sm" />
          <div className="studio-curve">
            <svg viewBox="0 0 220 90" fill="none" preserveAspectRatio="none">
              <path
                d="M0 82 C 55 80, 75 18, 130 22 C 175 25, 190 10, 220 6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="130" cy="22" r="4.5" fill="currentColor" />
            </svg>
          </div>
        </div>
        <div className="studio-layer studio-layer-front">
          <span className="studio-swatch studio-swatch-a" />
          <span className="studio-swatch studio-swatch-b" />
          <span className="studio-swatch studio-swatch-c" />
        </div>
      </div>
    </section>
  );
}
