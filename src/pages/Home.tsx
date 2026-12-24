import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import FocusBands from "../components/FocusBands";
import MdxBody from "../components/MdxBody";
import SEO from "../components/SEO";
import SectionRenderer from "../components/SectionRenderer";
import Hero from "../components/hero/Hero";
import { HomeBody, homePage, theme } from "../content";
import type { HomeDiscipline } from "../types/content";

type SectionStage = "raw" | "editing" | "glazed";

export default function Home() {
  const pageRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const triggeredSections = useRef<Set<string>>(new Set());
  const timersRef = useRef<number[]>([]);

  const [heroGlazed, setHeroGlazed] = useState(false);
  const [stages, setStages] = useState<Record<string, SectionStage>>({});

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = (theme.respectReducedMotion ?? true) && mq.matches;

    if (reduce) {
      document.documentElement.style.setProperty("--home-color-progress", "1");
      document.documentElement.dataset.homeGlass = "ready";
      setHeroGlazed(true);
      const allGlazed: Record<string, SectionStage> = {};
      for (const item of homePage.disciplines) allGlazed[item.id] = "glazed";
      setStages(allGlazed);
      return;
    }

    document.documentElement.style.setProperty("--home-color-progress", "0");
    document.documentElement.dataset.homeGlass = "raw";
    triggeredSections.current.clear();

    let rafId: number | null = null;
    let heroTriggered = false;

    const updateScroll = () => {
      rafId = null;
      const scrollY = window.scrollY;
      // Vividly color the hero diagram early in the scroll while it's still clearly visible
      const progress = Math.min(1, Math.max(0, scrollY / 280));
      document.documentElement.style.setProperty("--home-color-progress", progress.toFixed(4));

      if (scrollY >= 110 && !heroTriggered) {
        heroTriggered = true;
        const heroTimer = window.setTimeout(() => {
          document.documentElement.dataset.homeGlass = "ready";
          setHeroGlazed(true);
        }, 380);
        timersRef.current.push(heroTimer);
      }

      // Keep all 3 discipline sections & their images strictly greyscale until scrolled down to them
      if (scrollY < 40) return;

      const triggerRatio = window.innerWidth <= 768 ? 0.68 : 0.54;
      const triggerLine = window.innerHeight * triggerRatio;
      for (const item of homePage.disciplines) {
        if (triggeredSections.current.has(item.id)) continue;
        const el = sectionRefs.current[item.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        // Trigger once the section's top reaches the upper-middle of the viewport (or bottom of page)
        const nearBottom =
          window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
        if (rect.top <= triggerLine || nearBottom) {
          triggeredSections.current.add(item.id);
          setStages((prev) => ({ ...prev, [item.id]: "editing" }));
          const glazeTimer = window.setTimeout(() => {
            setStages((curr) => ({ ...curr, [item.id]: "glazed" }));
          }, 620);
          timersRef.current.push(glazeTimer);
        }
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      for (const id of timersRef.current) window.clearTimeout(id);
      timersRef.current = [];
      document.documentElement.style.removeProperty("--home-color-progress");
      delete document.documentElement.dataset.homeGlass;
    };
  }, []);

  return (
    <div ref={pageRef} className="home-scroll-stage">
      <SEO title={homePage.seoTitle} description={homePage.seoDescription} path="/" />
      <Hero glazed={heroGlazed} />

      <div id="disciplines" className="home-disciplines shell">
        {homePage.disciplines.map((item: HomeDiscipline, idx: number) => {
          const stage = stages[item.id] ?? "raw";
          const isReversed = idx % 2 === 1;
          return (
            <section
              key={item.id}
              id={item.id}
              ref={(el) => {
                sectionRefs.current[item.id] = el;
              }}
              data-discipline-id={item.id}
              className={`discipline-section stage-${stage}${isReversed ? " is-reversed" : ""}`}
              aria-labelledby={`heading-${item.id}`}
            >
              <div className="discipline-row">
                <div className="discipline-copy">
                  <h2 id={`heading-${item.id}`}>{item.title}</h2>
                  <p>{item.summary}</p>
                  <div className="discipline-actions">
                    <Link className="btn-modern" to={item.ctaUrl}>
                      {item.ctaLabel}
                    </Link>
                  </div>
                </div>

                <Link
                  to={item.ctaUrl}
                  className={`discipline-visual kind-${item.kind}`}
                  aria-label={item.ctaLabel}
                >
                  <div className="discipline-visual-inner">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.imageAlt || item.title}
                        loading="lazy"
                        width={1200}
                        height={760}
                      />
                    )}
                    <span className="edit-reticle" aria-hidden="true" />
                  </div>
                </Link>
              </div>
            </section>
          );
        })}
      </div>

      <FocusBands items={homePage.highlights} ariaLabel="Focus sections" />

      <SectionRenderer sections={homePage.sections} />

      <div className="shell home-mdx-wrap">
        <MdxBody Component={HomeBody} />
      </div>
    </div>
  );
}
