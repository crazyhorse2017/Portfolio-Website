import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import type { GalleryArtwork, GalleryRoom } from "../../data/glassLouvre";

interface InteriorRoomProps {
  room: GalleryRoom;
  phase: "diving" | "interior" | "ascending";
  onBackToFloorplan: () => void;
}

type StepDirection = "next" | "prev";

type TransitionState =
  | { kind: "idle" }
  | {
      kind: "snap";
      fromIndex: number;
      toIndex: number;
      direction: StepDirection;
      stage: "prepare" | "run";
    }
  | {
      kind: "pivot";
      fromIndex: number;
      toIndex: number;
      direction: StepDirection;
      stage: "turn-out" | "turn-in-prep" | "turn-in";
    };

type CompareMode = "after" | "before" | "split";

const SNAP_DURATION_MS = 410;
const PIVOT_OUT_MS = 300;
const PIVOT_IN_MS = 360;
const REDUCED_MOTION_MS = 200;

interface ArtworkFrameProps {
  artwork: GalleryArtwork;
  compareMode: CompareMode;
  splitPercent: number;
  onSplitChange: (nextPercent: number) => void;
  interactive: boolean;
}

function ArtworkFrame({
  artwork,
  compareMode,
  splitPercent,
  onSplitChange,
  interactive,
}: ArtworkFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = frameRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      onSplitChange(Math.max(4, Math.min(96, pct)));
    },
    [onSplitChange]
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || compareMode !== "split" || !artwork.beforeSrc) return;
    e.stopPropagation();
    draggingRef.current = true;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    e.stopPropagation();
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    e.stopPropagation();
    draggingRef.current = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const hasCompare = Boolean(artwork.beforeSrc);
  const showSplit = interactive && hasCompare && compareMode === "split";
  const showBeforeOnly = interactive && hasCompare && compareMode === "before";

  return (
    <div
      ref={frameRef}
      className={`gl-artwork-frame gl-aspect-${artwork.aspect}${showSplit ? " is-splitting" : ""}${isDragging ? " is-dragging" : ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      data-compare-surface={showSplit ? "true" : undefined}
    >
      {/* Crisp, 100% un-blurred artwork image */}
      <img
        className="gl-artwork-img"
        src={showBeforeOnly && artwork.beforeSrc ? artwork.beforeSrc : artwork.src}
        alt={artwork.alt}
        draggable={false}
        decoding="async"
      />

      {/* Interactive Before/After split overlay when active */}
      {showSplit && artwork.beforeSrc && (
        <>
          <div
            className="gl-compare-before-layer"
            style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
            aria-hidden="true"
          >
            <img
              className="gl-artwork-img"
              src={artwork.beforeSrc}
              alt=""
              draggable={false}
              decoding="async"
            />
          </div>

          <div
            className="gl-compare-divider"
            style={{ left: `${splitPercent}%` }}
            aria-hidden="true"
          >
            <span className="gl-compare-handle">
              <ChevronLeft size={13} strokeWidth={2.4} />
              <ChevronRight size={13} strokeWidth={2.4} />
            </span>
          </div>

          <span className="gl-compare-tag gl-compare-tag-left" aria-hidden="true">
            {artwork.beforeLabel || "Before"}
          </span>
          <span className="gl-compare-tag gl-compare-tag-right" aria-hidden="true">
            {artwork.afterLabel || "After"}
          </span>

          {/* Accessible range input for keyboard adjustment of split */}
          <input
            type="range"
            min={4}
            max={96}
            value={Math.round(splitPercent)}
            onChange={(e) => onSplitChange(Number(e.target.value))}
            onPointerDown={(e) => e.stopPropagation()}
            className="gl-compare-range-sr"
            aria-label={`Before and after comparison for ${artwork.title}`}
          />
        </>
      )}

      {showBeforeOnly && (
        <span className="gl-compare-tag gl-compare-tag-left" aria-hidden="true">
          {artwork.beforeLabel || "Before"}
        </span>
      )}
    </div>
  );
}

export default function InteriorRoom({
  room,
  phase,
  onBackToFloorplan,
}: InteriorRoomProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [transition, setTransition] = useState<TransitionState>({ kind: "idle" });
  const [compareMode, setCompareMode] = useState<CompareMode>("after");
  const [splitPercent, setSplitPercent] = useState(50);
  const [pivotNotice, setPivotNotice] = useState<string | null>(null);

  const isTransitioningRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; blocked: boolean } | null>(null);

  const artworks = room.artworks;
  const total = artworks.length;
  const canNavigate = total > 1;

  const clearScheduled = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Reset room indices cleanly when switching rooms
  useEffect(() => {
    clearScheduled();
    isTransitioningRef.current = false;
    setActiveIndex(0);
    setTransition({ kind: "idle" });
    setCompareMode("after");
    setSplitPercent(50);
    setPivotNotice(null);
    return clearScheduled;
  }, [room.id, clearScheduled]);

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const step = useCallback(
    (direction: StepDirection) => {
      // Strict anti-spam transition lock
      if (isTransitioningRef.current || phase !== "interior" || total <= 1) {
        return;
      }

      const isForwardWrap = direction === "next" && activeIndex === total - 1;
      const isBackwardWrap = direction === "prev" && activeIndex === 0;
      const targetIndex =
        direction === "next"
          ? isForwardWrap
            ? 0
            : activeIndex + 1
          : isBackwardWrap
            ? total - 1
            : activeIndex - 1;

      isTransitioningRef.current = true;
      setCompareMode("after");
      setSplitPercent(50);
      clearScheduled();

      const reduced = prefersReducedMotion();

      if (isForwardWrap || isBackwardWrap) {
        // Body Pivot-Turn Loop inside the rectangular gallery room
        setPivotNotice(direction === "next" ? "Turning corner to frame 01" : `Turning corner to frame ${String(total).padStart(2, "0")}`);

        if (reduced) {
          setTransition({
            kind: "snap",
            fromIndex: activeIndex,
            toIndex: targetIndex,
            direction,
            stage: "run",
          });
          schedule(() => {
            setActiveIndex(targetIndex);
            setTransition({ kind: "idle" });
            setPivotNotice(null);
            isTransitioningRef.current = false;
          }, REDUCED_MOTION_MS);
          return;
        }

        // Phase A: Rotate camera around vertical axis away from current wall
        setTransition({
          kind: "pivot",
          fromIndex: activeIndex,
          toIndex: targetIndex,
          direction,
          stage: "turn-out",
        });

        schedule(() => {
          // Midpoint: Mount incoming wall angled from the adjacent corner
          setActiveIndex(targetIndex);
          setTransition({
            kind: "pivot",
            fromIndex: activeIndex,
            toIndex: targetIndex,
            direction,
            stage: "turn-in-prep",
          });

          // Next frame: Sweep smoothly into straight-on view with zero overshoot
          rafRef.current = window.requestAnimationFrame(() => {
            rafRef.current = window.requestAnimationFrame(() => {
              setTransition({
                kind: "pivot",
                fromIndex: activeIndex,
                toIndex: targetIndex,
                direction,
                stage: "turn-in",
              });

              schedule(() => {
                setTransition({ kind: "idle" });
                setPivotNotice(null);
                isTransitioningRef.current = false;
              }, PIVOT_IN_MS + 25);
            });
          });
        }, PIVOT_OUT_MS);
        return;
      }

      // Discrete Zero-Inertia Single-Frame Snap
      setPivotNotice(null);
      if (reduced) {
        setTransition({
          kind: "snap",
          fromIndex: activeIndex,
          toIndex: targetIndex,
          direction,
          stage: "run",
        });
        schedule(() => {
          setActiveIndex(targetIndex);
          setTransition({ kind: "idle" });
          isTransitioningRef.current = false;
        }, REDUCED_MOTION_MS);
        return;
      }

      setTransition({
        kind: "snap",
        fromIndex: activeIndex,
        toIndex: targetIndex,
        direction,
        stage: "prepare",
      });

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = window.requestAnimationFrame(() => {
          setTransition({
            kind: "snap",
            fromIndex: activeIndex,
            toIndex: targetIndex,
            direction,
            stage: "run",
          });

          schedule(() => {
            setActiveIndex(targetIndex);
            setTransition({ kind: "idle" });
            isTransitioningRef.current = false;
          }, SNAP_DURATION_MS + 25);
        });
      });
    },
    [activeIndex, total, phase, clearScheduled, schedule]
  );

  // Full keyboard navigation (ArrowLeft, ArrowRight, Escape)
  useEffect(() => {
    if (phase !== "interior") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.tagName === "INPUT" && (target as HTMLInputElement).type === "range") {
        // Allow range slider to handle left/right when focused
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        step("next");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step("prev");
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (!isTransitioningRef.current) {
          onBackToFloorplan();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, step, onBackToFloorplan]);

  // One-item-per-swipe zero-inertia touch handler
  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (isTransitioningRef.current || phase !== "interior" || total <= 1) return;
    const target = e.target as HTMLElement | null;
    const isCompareSurface = Boolean(target?.closest("[data-compare-surface='true']"));
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      blocked: isCompareSurface,
    };
  };

  const handleTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.blocked || isTransitioningRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      step(dx < 0 ? "next" : "prev");
    }
  };

  const displayedIndex =
    transition.kind === "snap" && transition.stage === "run"
      ? transition.toIndex
      : activeIndex;
  const activeArtwork = artworks[displayedIndex] ?? artworks[0];

  const isLocked = transition.kind !== "idle" || phase !== "interior";

  // Coordinate horizontal room-wall edge parallax with frame snaps & body pivot turns
  let wallParallax = 0;
  let cameraClass = "gl-wall-camera";
  if (transition.kind === "pivot") {
    const sign = transition.direction === "next" ? -1 : 1;
    if (transition.stage === "turn-out") {
      wallParallax = sign * 86;
      cameraClass += ` is-pivot-out-${transition.direction}`;
    } else if (transition.stage === "turn-in-prep") {
      wallParallax = -sign * 86;
      cameraClass += ` is-pivot-in-prep-${transition.direction}`;
    } else if (transition.stage === "turn-in") {
      wallParallax = 0;
      cameraClass += ` is-pivot-in-${transition.direction}`;
    }
  } else if (transition.kind === "snap" && transition.stage === "run") {
    wallParallax = transition.direction === "next" ? -26 : 26;
  }

  const roomStyle = {
    "--room-base": room.palette.base,
    "--room-glow-a": room.palette.glowA,
    "--room-glow-b": room.palette.glowB,
    "--room-rim": room.palette.rim,
    "--room-tint": room.palette.tint,
    "--wall-parallax": `${wallParallax}px`,
  } as CSSProperties;

  return (
    <section
      className={`gl-interior-view gl-phase-${phase}`}
      style={roomStyle}
      aria-label={`${room.title} interior gallery room`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Room-tinted dark ambient lighting, ceiling spotlight, receding floor & perspective side walls */}
      <div className="gl-room-atmosphere" aria-hidden="true">
        <span className="gl-room-orb gl-room-orb-a" />
        <span className="gl-room-orb gl-room-orb-b" />
        <span className="gl-room-ceiling-rail" />
        <span className="gl-room-spotlight" />
        <span className="gl-room-exhibition-wall" />
        <span className="gl-room-baseboard" />
        <span className="gl-room-floor-plane" />
        <span className="gl-wall-edge gl-wall-edge-left" />
        <span className="gl-wall-edge gl-wall-edge-right" />
      </div>

      {/* Minimal typographic top chrome (borderless back button only; bottom dots handle indexing) */}
      <header className="gl-interior-bar">
        <button
          type="button"
          className="gl-back-btn"
          onClick={() => !isTransitioningRef.current && onBackToFloorplan()}
          disabled={isLocked}
          aria-label="Back to gallery floorplan (Escape)"
        >
          <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
          <span>Floorplan</span>
        </button>

        {pivotNotice && (
          <div className="gl-room-counter" aria-live="polite">
            <span className="gl-pivot-note">{pivotNotice}</span>
          </div>
        )}
      </header>

      {/* Center Interior Wall Stage (3D Pivot Camera + Proximity Auto-Hide Edge Arrows) */}
      <div className="gl-gallery-stage">
        {canNavigate && (
          <div className="gl-edge-zone gl-edge-zone-prev">
            <button
              type="button"
              className="gl-nav-arrow gl-nav-arrow-prev"
              onClick={() => step("prev")}
              disabled={isLocked}
              aria-label={
                activeIndex === 0
                  ? "Turn corner to final piece"
                  : "Previous piece"
              }
            >
              <ChevronLeft size={26} strokeWidth={1.65} aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="gl-wall-viewport">
          <div className={cameraClass}>
            {transition.kind === "snap" ? (
              <>
                <div
                  key={`from-${artworks[transition.fromIndex].id}`}
                  className={`gl-frame-slot gl-snap-out-${transition.direction}${transition.stage === "run" ? " is-running" : ""}`}
                >
                  <ArtworkFrame
                    artwork={artworks[transition.fromIndex]}
                    compareMode="after"
                    splitPercent={50}
                    onSplitChange={setSplitPercent}
                    interactive={false}
                  />
                </div>
                <div
                  key={`to-${artworks[transition.toIndex].id}`}
                  className={`gl-frame-slot gl-snap-in-${transition.direction}${transition.stage === "run" ? " is-running" : ""}`}
                >
                  <ArtworkFrame
                    artwork={artworks[transition.toIndex]}
                    compareMode="after"
                    splitPercent={50}
                    onSplitChange={setSplitPercent}
                    interactive={false}
                  />
                </div>
              </>
            ) : (
              <div key={`active-${activeArtwork.id}`} className="gl-frame-slot is-settled">
                <ArtworkFrame
                  artwork={activeArtwork}
                  compareMode={compareMode}
                  splitPercent={splitPercent}
                  onSplitChange={setSplitPercent}
                  interactive={!isLocked}
                />
              </div>
            )}
          </div>
        </div>

        {canNavigate && (
          <div className="gl-edge-zone gl-edge-zone-next">
            <button
              type="button"
              className="gl-nav-arrow gl-nav-arrow-next"
              onClick={() => step("next")}
              disabled={isLocked}
              aria-label={
                activeIndex === total - 1
                  ? "Turn corner back to first piece"
                  : "Next piece"
              }
            >
              <ChevronRight size={26} strokeWidth={1.65} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Slim Frosted Glass Museum Placard */}
      <footer className="gl-placard-wrap">
        <div className="gl-placard" role="region" aria-label="Artwork museum placard">
          <span className="gl-placard-bevel" aria-hidden="true" />
          <div className="gl-placard-main">
            <div className="gl-placard-head">
              <h3 className="gl-placard-title">{activeArtwork.title}</h3>
              {activeArtwork.category && (
                <span className="gl-placard-cat-group">
                  <span className="gl-placard-sep" aria-hidden="true">
                    —
                  </span>
                  <span className="gl-placard-cat">{activeArtwork.category}</span>
                </span>
              )}
            </div>
            {activeArtwork.craftNote && (
              <p className="gl-placard-note">{activeArtwork.craftNote}</p>
            )}
          </div>

          <div className="gl-placard-actions">
            {activeArtwork.beforeSrc && (
              <div
                className="gl-compare-segmented"
                role="radiogroup"
                aria-label="Artwork comparison mode"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={compareMode === "after"}
                  className={`gl-seg-btn${compareMode === "after" ? " is-active" : ""}`}
                  onClick={() => setCompareMode("after")}
                  disabled={isLocked}
                >
                  {activeArtwork.afterLabel || "Final"}
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={compareMode === "split"}
                  className={`gl-seg-btn${compareMode === "split" ? " is-active" : ""}`}
                  onClick={() => setCompareMode("split")}
                  disabled={isLocked}
                >
                  Split
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={compareMode === "before"}
                  className={`gl-seg-btn${compareMode === "before" ? " is-active" : ""}`}
                  onClick={() => setCompareMode("before")}
                  disabled={isLocked}
                >
                  {activeArtwork.beforeLabel || "Original"}
                </button>
              </div>
            )}

            {activeArtwork.credit &&
              (activeArtwork.credit.url ? (
                <a
                  className="gl-credit-link"
                  href={activeArtwork.credit.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>
                    {activeArtwork.credit.source
                      ? `${activeArtwork.credit.author} · ${activeArtwork.credit.source}`
                      : activeArtwork.credit.author}
                  </span>
                  <ExternalLink size={11} strokeWidth={1.8} aria-hidden="true" />
                </a>
              ) : (
                <span className="gl-credit-link">
                  {activeArtwork.credit.source
                    ? `${activeArtwork.credit.author} · ${activeArtwork.credit.source}`
                    : activeArtwork.credit.author}
                </span>
              ))}
          </div>
        </div>

        {/* Minimal piece position indicator strip (non-interactive readout + mobile arrow bar) */}
        {canNavigate && (
          <div className="gl-room-progress-bar">
            <div className="gl-mobile-step-controls">
              <button
                type="button"
                className="gl-mobile-step-btn"
                onClick={() => step("prev")}
                disabled={isLocked}
                aria-label="Previous piece"
              >
                <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
                <span>Prev</span>
              </button>
              {total <= 12 ? (
                <div className="gl-progress-dots" aria-hidden="true">
                  {artworks.map((art, i) => (
                    <span
                      key={art.id}
                      className={`gl-progress-dot${i === displayedIndex ? " is-active" : ""}`}
                    />
                  ))}
                </div>
              ) : (
                <div className="gl-progress-track" aria-hidden="true">
                  <span
                    className="gl-progress-fill"
                    style={{ width: `${((displayedIndex + 1) / total) * 100}%` }}
                  />
                </div>
              )}
              <button
                type="button"
                className="gl-mobile-step-btn"
                onClick={() => step("next")}
                disabled={isLocked}
                aria-label="Next piece"
              >
                <span>Next</span>
                <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </footer>
    </section>
  );
}
