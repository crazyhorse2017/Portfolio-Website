import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MdxBody from "../components/MdxBody";
import SEO from "../components/SEO";
import SectionRenderer from "../components/SectionRenderer";
import Floorplan3D from "../components/gallery/Floorplan3D";
import InteriorRoom from "../components/gallery/InteriorRoom";
import "../components/gallery/GlassLouvre.css";
import { PhotoEditingBody, photoEditingPage } from "../content";
import { buildGalleryFloorsFromCms, type GalleryRoom } from "../data/glassLouvre";

type GalleryPhase = "blueprint" | "diving" | "interior" | "ascending";

const DIVE_MS = 460;
const ASCEND_MS = 380;

/**
 * Static diagonal bevel normal map encoded as an inline SVG data URI
 * for lightweight Snell's Law edge refraction along resting glass bezels.
 */
const BEVEL_NORMAL_MAP_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="rx" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="rgb(230,128,128)"/>
          <stop offset="12%" stop-color="rgb(128,128,128)"/>
          <stop offset="88%" stop-color="rgb(128,128,128)"/>
          <stop offset="100%" stop-color="rgb(26,128,128)"/>
        </linearGradient>
        <linearGradient id="ry" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgb(128,230,128)"/>
          <stop offset="12%" stop-color="rgb(128,128,128)"/>
          <stop offset="88%" stop-color="rgb(128,128,128)"/>
          <stop offset="100%" stop-color="rgb(128,26,128)"/>
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill="url(#rx)"/>
      <rect width="120" height="120" fill="url(#ry)" style="mix-blend-mode:overlay"/>
    </svg>`
  );

export default function PhotoGallery({ path = "/photo-editing" }: { path?: string }) {
  const floors = useMemo(
    () => buildGalleryFloorsFromCms(photoEditingPage.floors),
    []
  );

  const [activeFloorIndex, setActiveFloorIndex] = useState(0);
  const [activeRoom, setActiveRoom] = useState<GalleryRoom | null>(null);
  const [phase, setPhase] = useState<GalleryPhase>("blueprint");
  const [diveOrigin, setDiveOrigin] = useState({ x: 50, y: 50 });

  const transitionTimerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  // Load Adobe Fonts Typekit stylesheet automatically when a Kit ID is set in Pages CMS
  useEffect(() => {
    const kitId = photoEditingPage.adobeFontsKitId?.trim();
    if (!kitId) return;
    const id = "gl-adobe-fonts-kit";
    let link = document.getElementById(id) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      document.head.append(link);
    }
    link.href = kitId.startsWith("http")
      ? kitId
      : `https://use.typekit.net/${encodeURIComponent(kitId)}.css`;
  }, []);

  const safeFloorIndex = Math.min(activeFloorIndex, Math.max(0, floors.length - 1));

  const handleEnterRoom = useCallback(
    (room: GalleryRoom, origin: { x: number; y: number }) => {
      if (phase !== "blueprint") return;
      clearTimer();
      setDiveOrigin(origin);
      setActiveRoom(room);
      setPhase("diving");

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      transitionTimerRef.current = window.setTimeout(
        () => {
          setPhase("interior");
        },
        reduced ? 180 : DIVE_MS
      );
    },
    [phase, clearTimer]
  );

  const handleBackToFloorplan = useCallback(() => {
    if (phase !== "interior") return;
    clearTimer();
    setPhase("ascending");

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    transitionTimerRef.current = window.setTimeout(
      () => {
        setPhase("blueprint");
        setActiveRoom(null);
      },
      reduced ? 160 : ASCEND_MS
    );
  }, [phase, clearTimer]);

  const showBlueprint = phase === "blueprint" || phase === "diving" || phase === "ascending";
  const showInterior =
    activeRoom !== null && (phase === "diving" || phase === "interior" || phase === "ascending");

  const focusSections = photoEditingPage.highlights ?? [];
  const customSections = photoEditingPage.sections ?? [];
  const pageHeading = photoEditingPage.heading?.trim() || "Photo Gallery";

  return (
    <div className="gl-page-wrapper">
      <SEO
        title={photoEditingPage.seoTitle || "Photo Gallery — Alex Rann"}
        description={
          photoEditingPage.seoDescription ||
          "Interactive architectural glass gallery showcasing photo manipulation, night street retouching, and live fire and aerial composites by Alex Rann."
        }
        path={path}
      />

      {/* Single Cooper Black Page Header */}
      <header className="gl-page-hero">
        <h1 className="gl-page-title">{pageHeading}</h1>
      </header>

      {/* Main Glass Louvre Interactive Gallery Feature */}
      <div className="gl-root">
        {/* Shared SVG filter definitions for localized glass bevel refraction */}
        <svg className="gl-svg-defs" aria-hidden="true" focusable="false">
          <defs>
            <filter id="gl-refract-bevel" x="-4%" y="-4%" width="108%" height="108%">
              <feImage href={BEVEL_NORMAL_MAP_URI} result="normalMap" preserveAspectRatio="none" />
              <feDisplacementMap
                in="SourceGraphic"
                in2="normalMap"
                scale="3.5"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        <div className="gl-stage-shell">
          {showBlueprint && (
            <Floorplan3D
              floors={floors}
              activeFloorIndex={safeFloorIndex}
              onSelectFloor={setActiveFloorIndex}
              onEnterRoom={handleEnterRoom}
              divingRoomId={phase === "diving" ? activeRoom?.id ?? null : null}
              phase={phase}
              diveOrigin={diveOrigin}
            />
          )}

          {showInterior && activeRoom && (
            <InteriorRoom
              room={activeRoom}
              phase={
                phase === "interior" ? "interior" : phase === "diving" ? "diving" : "ascending"
              }
              onBackToFloorplan={handleBackToFloorplan}
            />
          )}
        </div>
      </div>

      {/* Divider sitting below the gallery feature */}
      <hr className="gl-below-divider" aria-hidden="true" />

      {/* Alternating 2/3-width Focus Sections glued to Left / Right edges */}
      {focusSections.length > 0 && (
        <section className="gl-focus-stack" aria-label="Focus sections">
          {focusSections.map((item, idx) => {
            const side = idx % 2 === 0 ? "left" : "right";
            return (
              <article
                key={`${item.title}-${idx}`}
                className={`gl-focus-band gl-focus-band-${side}`}
              >
                <div className="gl-focus-band-inner">
                  <h2>{item.title}</h2>
                  {item.detail && <p>{item.detail}</p>}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {customSections.length > 0 && <SectionRenderer sections={customSections} />}

      <div className="shell page-mdx-wrap">
        <MdxBody Component={PhotoEditingBody} />
      </div>
    </div>
  );
}
