import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { NavLinkItem } from "../../types/content";

type LinkMetric = {
  left: number;
  width: number;
  center: number;
  url: string;
};

type AutoDragState = {
  startTime: number;
  duration: number;
  fromX: number;
  toX: number;
  fromW: number;
  toW: number;
};

/**
 * Generates a static Snell's Law refraction displacement map for a rounded-capsule
 * convex glass lens (air IOR 1.0 -> crown glass IOR 1.52).
 * Generated ONCE and cached on the lens element (never re-uploaded during animation!).
 */
function buildSnellRefractionMap(width = 192, height = 64): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(width, height);
  const data = img.data;
  const aspect = width / height;
  const halfH = 0.5;
  const halfW = 0.5 * aspect;
  const radius = halfH;
  const straightHalf = Math.max(0, halfW - radius);
  const bevel = 0.38;
  const iorRatio = 1.0 / 1.52;

  for (let py = 0; py < height; py++) {
    const ny = (py + 0.5) / height - 0.5;
    for (let px = 0; px < width; px++) {
      const nx = ((px + 0.5) / width - 0.5) * aspect;

      const clampedX = Math.max(-straightHalf, Math.min(straightHalf, nx));
      const rx = nx - clampedX;
      const ry = ny;
      const distFromCore = Math.hypot(rx, ry);
      const sdf = distFromCore - radius;

      let dx = 0;
      let dy = 0;

      if (sdf < 0) {
        const depth = -sdf;
        const gx = distFromCore > 1e-5 ? rx / distFromCore : 0;
        const gy = distFromCore > 1e-5 ? ry / distFromCore : 0;

        if (depth < bevel) {
          const t = 1 - depth / bevel;
          const sinTheta1 = Math.min(0.95, t * 0.94);
          const sinTheta2 = sinTheta1 * iorRatio;
          const cosTheta1 = Math.sqrt(Math.max(0.03, 1 - sinTheta1 * sinTheta1));
          const cosTheta2 = Math.sqrt(Math.max(0.03, 1 - sinTheta2 * sinTheta2));
          const bend = Math.min(1, (sinTheta1 / cosTheta1 - sinTheta2 / cosTheta2) * 0.45);
          dx = gx * bend;
          dy = gy * bend;
        } else {
          dx = (nx / halfW) * 0.14;
          dy = (ny / halfH) * 0.14;
        }
      }

      const idx = (py * width + px) * 4;
      data[idx] = Math.round(Math.max(0, Math.min(255, 128 + dx * 127)));
      data[idx + 1] = Math.round(Math.max(0, Math.min(255, 128 + dy * 127)));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

function getActiveIndex(links: NavLinkItem[], pathname: string): number {
  const exact = links.findIndex((item) => item.url === pathname);
  if (exact >= 0) return exact;
  if (pathname.startsWith("/projects/")) {
    const webDevIdx = links.findIndex((item) => item.url === "/web-dev");
    if (webDevIdx >= 0) return webDevIdx;
  }
  const prefix = links.findIndex(
    (item) => item.url !== "/" && pathname.startsWith(`${item.url}/`),
  );
  return prefix >= 0 ? prefix : 0;
}

/** Smooth cubic/sine hybrid ease — responsive start, silky finish */
function easeInOutSine(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return 0.5 - 0.5 * Math.cos(Math.PI * x);
}

/** C-infinity smooth bell curve: sin²(πt) has exact zero slope at start & end */
function smoothLiftBell(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  const s = Math.sin(Math.PI * x);
  return s * s;
}

export default function LiquidGlassNav({ links }: { links: NavLinkItem[] }) {
  const location = useLocation();
  const navigate = useNavigate();
  const rawId = useId();
  const filterId = `lg-refract-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const railRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const metricsRef = useRef<LinkMetric[]>([]);
  const railWidthRef = useRef(500);
  const mainDispRef = useRef<SVGFEDisplacementMapElement>(null);

  const activeIndex = getActiveIndex(links, location.pathname);

  // Pure GPU rAF state (zero DOM measurements inside rAF!)
  const posX = useRef(5);
  const targetX = useRef(5);
  const velX = useRef(0);
  const curW = useRef(76);
  const targetW = useRef(76);
  const velW = useRef(0);
  const lift = useRef(0);
  const dispScale = useRef(0);
  const lastFrameTime = useRef<number | null>(null);

  const autoDragRef = useRef<AutoDragState | null>(null);
  const pointerDownRef = useRef(false);
  const activePointerId = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const hasMovedRef = useRef(false);
  const dragStartClientX = useRef(0);
  const dragGrabOffsetX = useRef(0);
  const pointerDownIdx = useRef<number | null>(null);
  const suppressNextLinkClick = useRef(false);
  const manualDropUrlRef = useRef<string | null>(null);
  const rafId = useRef<number | null>(null);
  const reducedMotion = useRef(false);

  const [isDragging, setIsDragging] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  const refractionMapUrl = useMemo(() => buildSnellRefractionMap(192, 64), []);

  const findNearestMetric = useCallback((centerX: number): { index: number; width: number } => {
    const list = metricsRef.current;
    if (list.length === 0) return { index: 0, width: 76 };
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < list.length; i++) {
      const dist = Math.abs(list[i].center - centerX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    for (let i = 0; i < list.length - 1; i++) {
      const a = list[i];
      const b = list[i + 1];
      if (centerX >= a.center && centerX <= b.center && b.center > a.center) {
        const t = (centerX - a.center) / (b.center - a.center);
        return { index: bestIdx, width: a.width + (b.width - a.width) * t };
      }
    }
    return { index: bestIdx, width: list[bestIdx].width };
  }, []);

  /**
   * Pure GPU-composited frame update:
   * - Zero clientWidth/getBoundingClientRect reads (zero forced reflow!)
   * - Zero <feImage> DOM attribute churn (static 100% map inside moving lens viewport!)
   * - Pure translate3d + scale transforms on GPU layers
   */
  const applyVars = useCallback((x: number, w: number, vx: number, liftAmt: number, disp: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const railW = railWidthRef.current;

    const expandX = liftAmt * 6;
    const visualX = Math.max(2, x - expandX);
    const visualW = Math.min(railW - visualX - 2, w + expandX * 2);
    const specularShift = Math.max(-18, Math.min(18, vx * 0.03));

    const scaleX = 1 + liftAmt * 0.035;
    const scaleY = 1 + liftAmt * 0.22;
    const liftY = -liftAmt * 2;
    const textScaleX = 1 + liftAmt * 0.06;
    const textScaleY = 1 + liftAmt * 0.09;
    // Chromatic dispersion offset in px (GPU text-shadow — zero extra SVG passes!)
    const chromaPx = liftAmt * 1.35 + Math.min(0.8, Math.abs(vx) * 0.0012);

    rail.style.setProperty("--pill-x", `${visualX.toFixed(2)}px`);
    rail.style.setProperty("--pill-neg-x", `${(-visualX + 5).toFixed(2)}px`);
    rail.style.setProperty("--pill-w", `${visualW.toFixed(2)}px`);
    rail.style.setProperty("--pill-right-edge", `${(visualX + visualW).toFixed(2)}px`);
    rail.style.setProperty("--pill-spec-shift", `${specularShift.toFixed(2)}px`);
    rail.style.setProperty("--pill-scale-x", scaleX.toFixed(4));
    rail.style.setProperty("--pill-scale-y", scaleY.toFixed(4));
    rail.style.setProperty("--pill-lift-y", `${liftY.toFixed(2)}px`);
    rail.style.setProperty("--pill-text-scale-x", textScaleX.toFixed(4));
    rail.style.setProperty("--pill-text-scale-y", textScaleY.toFixed(4));
    rail.style.setProperty("--pill-lift", liftAmt.toFixed(3));
    rail.style.setProperty("--pill-chroma", `${chromaPx.toFixed(2)}px`);

    // Single lightweight localized Snell displacement scale update
    if (mainDispRef.current) {
      mainDispRef.current.setAttribute("scale", disp.toFixed(1));
    }
  }, []);

  const stepPhysics = useCallback(
    (now: number) => {
      const prev = lastFrameTime.current ?? now - 16.67;
      lastFrameTime.current = now;
      const dt = Math.min(0.034, Math.max(0.001, (now - prev) / 1000));

      // Case A: Fast, silky unified auto-drag on click
      const auto = autoDragRef.current;
      if (auto && !isDraggingRef.current) {
        const rawT = (now - auto.startTime) / auto.duration;
        const clampedT = Math.max(0, Math.min(1, rawT));

        const easedMove = easeInOutSine(clampedT);
        const nextX = auto.fromX + (auto.toX - auto.fromX) * easedMove;

        const { width: interpW } = findNearestMetric(nextX + curW.current / 2);
        const blendedTargetW = interpW * (1 - easedMove) + auto.toW * easedMove;
        const nextW = curW.current + (blendedTargetW - curW.current) * (1 - Math.exp(-22 * dt));

        velX.current = (nextX - posX.current) / dt;
        posX.current = nextX;
        curW.current = nextW;
        targetX.current = auto.toX;
        targetW.current = auto.toW;

        const targetLift = smoothLiftBell(clampedT);
        lift.current += (targetLift - lift.current) * (1 - Math.exp(-24 * dt));

        const desiredDisp = lift.current * 14 + Math.min(5, Math.abs(velX.current) * 0.006);
        dispScale.current += (desiredDisp - dispScale.current) * (1 - Math.exp(-20 * dt));

        applyVars(posX.current, curW.current, velX.current, lift.current, dispScale.current);

        if (rawT >= 1) {
          autoDragRef.current = null;
          velX.current *= 0.2;
        }

        rafId.current = window.requestAnimationFrame(stepPhysics);
        return;
      }

      // Case B: Responsive manual drag + crisp critically-damped landing (zeta = 1.0)
      const omega = isDraggingRef.current ? 26.0 : 18.0;
      const zeta = 1.0;

      const accX =
        omega * omega * (targetX.current - posX.current) - 2 * zeta * omega * velX.current;
      velX.current += accX * dt;
      posX.current += velX.current * dt;

      const accW =
        omega * omega * (targetW.current - curW.current) - 2 * zeta * omega * velW.current;
      velW.current += accW * dt;
      curW.current += velW.current * dt;

      const remainingDist = Math.abs(targetX.current - posX.current);
      const desiredLift = isDraggingRef.current ? 1 : 0;
      const liftRate = desiredLift > lift.current ? 20 : 13;
      lift.current += (desiredLift - lift.current) * (1 - Math.exp(-liftRate * dt));

      const desiredDisp = lift.current * 14 + Math.min(5, Math.abs(velX.current) * 0.006);
      dispScale.current += (desiredDisp - dispScale.current) * (1 - Math.exp(-18 * dt));

      applyVars(posX.current, curW.current, velX.current, lift.current, dispScale.current);

      const settled =
        !isDraggingRef.current &&
        remainingDist < 0.08 &&
        Math.abs(velX.current) < 0.3 &&
        Math.abs(targetW.current - curW.current) < 0.08 &&
        Math.abs(velW.current) < 0.3 &&
        lift.current < 0.002 &&
        dispScale.current < 0.08;

      if (settled) {
        posX.current = targetX.current;
        curW.current = targetW.current;
        velX.current = 0;
        velW.current = 0;
        lift.current = 0;
        dispScale.current = 0;
        applyVars(posX.current, curW.current, 0, 0, 0);
        lastFrameTime.current = null;
        rafId.current = null;
        return;
      }

      rafId.current = window.requestAnimationFrame(stepPhysics);
    },
    [applyVars, findNearestMetric],
  );

  const schedulePhysics = useCallback(() => {
    if (reducedMotion.current) {
      autoDragRef.current = null;
      posX.current = targetX.current;
      curW.current = targetW.current;
      velX.current = 0;
      velW.current = 0;
      lift.current = isDraggingRef.current ? 0.5 : 0;
      dispScale.current = 0;
      applyVars(posX.current, curW.current, 0, lift.current, 0);
      return;
    }
    if (rafId.current === null) {
      lastFrameTime.current = null;
      rafId.current = window.requestAnimationFrame(stepPhysics);
    }
  }, [applyVars, stepPhysics]);

  const startAutoDragTo = useCallback(
    (destLeft: number, destWidth: number) => {
      const distance = Math.abs(destLeft - posX.current);
      targetX.current = destLeft;
      targetW.current = destWidth;

      if (distance < 3 || reducedMotion.current) {
        autoDragRef.current = null;
        schedulePhysics();
        return;
      }

      // Fast, responsive, silky duration (260ms adjacent -> 390ms full-rail)
      const duration = Math.min(390, Math.max(260, 235 + distance * 0.34));
      autoDragRef.current = {
        startTime: performance.now(),
        duration,
        fromX: posX.current,
        toX: destLeft,
        fromW: curW.current,
        toW: destWidth,
      };
      schedulePhysics();
    },
    [schedulePhysics],
  );

  const measureLinks = useCallback(
    (snapImmediate = false) => {
      const rail = railRef.current;
      if (!rail) return;
      const railRect = rail.getBoundingClientRect();
      if (railRect.width === 0) return;

      railWidthRef.current = railRect.width;

      const nextMetrics: LinkMetric[] = links.map((item, idx) => {
        const el = itemRefs.current[idx];
        if (!el) return { left: 5, width: 76, center: 43, url: item.url };
        const rect = el.getBoundingClientRect();
        const left = rect.left - railRect.left;
        return {
          left,
          width: rect.width,
          center: left + rect.width / 2,
          url: item.url,
        };
      });
      metricsRef.current = nextMetrics;

      const active = nextMetrics[activeIndex] ?? nextMetrics[0];
      if (!active) return;

      if (snapImmediate || !ready) {
        autoDragRef.current = null;
        posX.current = active.left;
        curW.current = active.width;
        targetX.current = active.left;
        targetW.current = active.width;
        applyVars(active.left, active.width, 0, 0, 0);
        setReady(true);
        return;
      }

      if (manualDropUrlRef.current === active.url) {
        manualDropUrlRef.current = null;
        targetX.current = active.left;
        targetW.current = active.width;
        schedulePhysics();
        return;
      }

      if (autoDragRef.current && Math.abs(autoDragRef.current.toX - active.left) < 2) {
        return;
      }

      if (!isDraggingRef.current) {
        startAutoDragTo(active.left, active.width);
      }
    },
    [activeIndex, applyVars, links, ready, schedulePhysics, startAutoDragTo],
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotion.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      if (rafId.current !== null) window.cancelAnimationFrame(rafId.current);
    };
  }, []);

  useLayoutEffect(() => {
    measureLinks(!ready);
  }, [activeIndex, links, measureLinks, ready]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let lastWidth = rail.clientWidth;
    const ro = new ResizeObserver(() => {
      if (rail.clientWidth !== lastWidth) {
        lastWidth = rail.clientWidth;
        measureLinks(true);
      }
    });
    ro.observe(rail);
    const onFontsReady = () => {
      if (!autoDragRef.current && !isDraggingRef.current) measureLinks(true);
    };
    document.fonts?.ready.then(onFontsReady);
    document.fonts?.addEventListener?.("loadingdone", onFontsReady);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", onFontsReady);
    };
  }, [measureLinks]);

  const findLinkAtX = (pointerX: number): number => {
    const list = metricsRef.current;
    for (let i = 0; i < list.length; i++) {
      if (pointerX >= list[i].left && pointerX <= list[i].left + list[i].width) {
        return i;
      }
    }
    return findNearestMetric(pointerX).index;
  };

  const clampToLinks = (rawX: number, w: number): number => {
    const list = metricsRef.current;
    if (list.length === 0) return rawX;
    const minX = list[0].left;
    const last = list[list.length - 1];
    const maxX = Math.max(minX, last.left + last.width - w);
    return Math.min(maxX, Math.max(minX, rawX));
  };

  const navigateWithAutoDrag = (index: number, useAutoDrag: boolean) => {
    const targetMetric = metricsRef.current[index];
    const targetItem = links[index];
    if (!targetItem) return;

    if (targetMetric) {
      if (useAutoDrag) {
        manualDropUrlRef.current = null;
        startAutoDragTo(targetMetric.left, targetMetric.width);
      } else {
        manualDropUrlRef.current = targetItem.url;
        autoDragRef.current = null;
        targetX.current = targetMetric.left;
        targetW.current = targetMetric.width;
        schedulePhysics();
      }
    }

    if (/^https?:\/\//i.test(targetItem.url) || targetItem.openInNewTab) {
      window.open(targetItem.url, "_blank", "noopener,noreferrer");
    } else if (targetItem.url !== location.pathname) {
      navigate(targetItem.url);
    }
  };

  function handleRailPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const rail = railRef.current;
    if (!rail) return;

    const railRect = rail.getBoundingClientRect();
    railWidthRef.current = railRect.width;
    const pointerX = event.clientX - railRect.left;
    const withinPill = pointerX >= posX.current - 6 && pointerX <= posX.current + curW.current + 6;

    pointerDownRef.current = true;
    activePointerId.current = event.pointerId;
    dragStartClientX.current = event.clientX;
    dragGrabOffsetX.current = withinPill ? pointerX - posX.current : curW.current / 2;
    pointerDownIdx.current = findLinkAtX(pointerX);
    hasMovedRef.current = false;
    suppressNextLinkClick.current = false;

    if (withinPill) {
      autoDragRef.current = null;
      event.currentTarget.setPointerCapture(event.pointerId);
      isDraggingRef.current = true;
      setIsDragging(true);
      setHoveredIdx(activeIndex);
      schedulePhysics();
    }
  }

  function handleRailPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!pointerDownRef.current || activePointerId.current !== event.pointerId) return;
    const rail = railRef.current;
    if (!rail) return;

    const deltaX = Math.abs(event.clientX - dragStartClientX.current);
    if (!isDraggingRef.current && deltaX > 5) {
      autoDragRef.current = null;
      event.currentTarget.setPointerCapture(event.pointerId);
      isDraggingRef.current = true;
      setIsDragging(true);
    }
    if (!isDraggingRef.current) return;

    if (deltaX > 5) hasMovedRef.current = true;

    const railRect = rail.getBoundingClientRect();
    const pointerX = event.clientX - railRect.left;
    const tentativeX = pointerX - dragGrabOffsetX.current;
    const tentativeCenter = tentativeX + curW.current / 2;
    const { index, width } = findNearestMetric(tentativeCenter);

    targetX.current = clampToLinks(tentativeX, width);
    targetW.current = width;
    setHoveredIdx(index);
    schedulePhysics();
  }

  function finishDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    activePointerId.current = null;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const wasDragging = isDraggingRef.current;
    const didMove = hasMovedRef.current;
    const clickedIdx = pointerDownIdx.current;
    pointerDownIdx.current = null;

    isDraggingRef.current = false;
    setIsDragging(false);
    setHoveredIdx(null);

    if (wasDragging && didMove) {
      suppressNextLinkClick.current = true;
      const center = targetX.current + targetW.current / 2;
      const { index } = findNearestMetric(center);
      navigateWithAutoDrag(index, false);
      return;
    }

    if (clickedIdx !== null) {
      suppressNextLinkClick.current = true;
      navigateWithAutoDrag(clickedIdx, true);
      return;
    }

    const activeMetric = metricsRef.current[activeIndex];
    if (activeMetric) {
      targetX.current = activeMetric.left;
      targetW.current = activeMetric.width;
      schedulePhysics();
    }
  }

  function handleLinkClick(event: React.MouseEvent<HTMLAnchorElement>, idx: number) {
    const item = links[idx];
    if (!item || /^https?:\/\//i.test(item.url) || item.openInNewTab) return;
    event.preventDefault();
    if (suppressNextLinkClick.current) {
      suppressNextLinkClick.current = false;
      return;
    }
    navigateWithAutoDrag(idx, true);
  }

  const effectiveActiveIdx = isDragging && hoveredIdx !== null ? hoveredIdx : activeIndex;

  const renderLabelRow = (prefix: string) =>
    links.map((item, idx) => (
      <span
        key={`${prefix}-${item.label}`}
        data-label={item.label}
        className={`glass-nav-label${idx === effectiveActiveIdx ? " is-active" : ""}`}
      >
        {item.label}
      </span>
    ));

  return (
    <nav className="primary-nav" aria-label="Main navigation">
      {/* Lightweight single-pass localized Snell's Law filter (static map, zero per-frame re-upload!) */}
      <svg className="liquid-glass-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id={filterId} x="-6%" y="-20%" width="112%" height="140%">
            {refractionMapUrl && (
              <>
                <feImage
                  href={refractionMapUrl}
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  preserveAspectRatio="none"
                  result="refractMap"
                />
                <feDisplacementMap
                  ref={mainDispRef}
                  in="SourceGraphic"
                  in2="refractMap"
                  scale="0"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </>
            )}
          </filter>
        </defs>
      </svg>

      {/* Sculpted Liquid Glass Outer Pill Rail */}
      <div
        ref={railRef}
        className={`glass-nav-rail${isDragging ? " is-dragging" : ""}${ready ? " is-ready" : ""}`}
        onPointerDown={handleRailPointerDown}
        onPointerMove={handleRailPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <span className="glass-nav-rail-rim" aria-hidden="true" />

        {/* Layer 1: Crisp un-distorted nav text outside the glass lens */}
        <div className="glass-nav-items glass-nav-outside-left" aria-hidden="true">
          {renderLabelRow("left")}
        </div>
        <div className="glass-nav-items glass-nav-outside-right" aria-hidden="true">
          {renderLabelRow("right")}
        </div>

        {/* Layer 2 + 3 + 4: Single GPU-Composited Moving Liquid Glass Lens (Body + Refracted Text + Fresnel Rim) */}
        <div className="glass-lens-unit" aria-hidden="true">
          <span className="glass-lens-body" />
          <div className="glass-lens-viewport" style={{ filter: `url(#${filterId})` }}>
            <div className="glass-nav-items glass-nav-items-refracted">
              {renderLabelRow("refract")}
            </div>
          </div>
          <span className="glass-lens-fresnel" />
          <span className="glass-lens-specular" />
        </div>

        {/* Layer 5: Semantic Click & Keyboard Navigation Hit Targets */}
        <div className="glass-nav-items glass-nav-hitlayer">
          {links.map((item, idx) => {
            const isExternal = /^https?:\/\//i.test(item.url) || item.openInNewTab;
            return (
              <a
                key={item.label}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                href={item.url}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noreferrer" : undefined}
                aria-current={idx === activeIndex ? "page" : undefined}
                draggable={false}
                data-label={item.label}
                className="glass-nav-hitlink"
                onClick={(event) => handleLinkClick(event, idx)}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
