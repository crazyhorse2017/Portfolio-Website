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
 * Generates a physically-derived Snell's Law refraction displacement map for a
 * rounded-capsule convex glass lens (air IOR 1.0 -> crown glass IOR 1.52).
 * Red encodes horizontal UV refraction, Green encodes vertical UV refraction.
 * Neutral 128 = zero displacement.
 */
function buildSnellRefractionMap(width = 256, height = 80): string {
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
  const bevel = 0.36;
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
          const sinTheta1 = Math.min(0.96, t * 0.95);
          const sinTheta2 = sinTheta1 * iorRatio;
          const cosTheta1 = Math.sqrt(Math.max(0.02, 1 - sinTheta1 * sinTheta1));
          const cosTheta2 = Math.sqrt(Math.max(0.02, 1 - sinTheta2 * sinTheta2));
          const bend = Math.min(1, (sinTheta1 / cosTheta1 - sinTheta2 / cosTheta2) * 0.48);
          dx = gx * bend;
          dy = gy * bend;
        } else {
          dx = (nx / halfW) * 0.16;
          dy = (ny / halfH) * 0.16;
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

/** Ultra-smooth sinusoidal ease — starts moving gently at t=0, lands with zero jerk at t=1 */
function easeInOutSine(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return 0.5 - 0.5 * Math.cos(Math.PI * x);
}

/** C-infinity smooth bell curve: sin²(πt) has zero slope at both t=0 and t=1 — zero plop! */
function smoothLiftBell(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  const s = Math.sin(Math.PI * x);
  return s * s;
}

export default function LiquidGlassNav({ links }: { links: NavLinkItem[] }) {
  const location = useLocation();
  const navigate = useNavigate();
  const rawId = useId();
  const filterId = `liquid-glass-refract-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const grainId = `liquid-glass-grain-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const railRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const metricsRef = useRef<LinkMetric[]>([]);
  const filterRef = useRef<SVGFilterElement>(null);
  const feImageRef = useRef<SVGFEImageElement>(null);
  const mainDispRef = useRef<SVGFEDisplacementMapElement>(null);
  const redDispRef = useRef<SVGFEDisplacementMapElement>(null);
  const blueDispRef = useRef<SVGFEDisplacementMapElement>(null);

  const activeIndex = getActiveIndex(links, location.pathname);

  // Silky critically-damped continuous physics state
  const posX = useRef(5);
  const targetX = useRef(5);
  const velX = useRef(0);
  const curW = useRef(76);
  const targetW = useRef(76);
  const velW = useRef(0);

  // Continuous 0..1 glass pop-up / lift / refraction energy
  const lift = useRef(0);
  const dispScale = useRef(3.2);
  const lastFrameTime = useRef<number | null>(null);

  // Automated drag-glide timeline (identical optical pop-up, expansion, and refraction as manual drag!)
  const autoDragRef = useRef<AutoDragState | null>(null);

  // Pointer interaction state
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

  const refractionMapUrl = useMemo(() => buildSnellRefractionMap(256, 80), []);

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

  const applyVars = useCallback((x: number, w: number, vx: number, liftAmt: number, disp: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const railW = rail.clientWidth || 1;
    const railH = rail.clientHeight || 48;

    const expandX = liftAmt * 7;
    const visualX = Math.max(2, x - expandX);
    const visualW = Math.min(railW - visualX - 2, w + expandX * 2);
    const clipRight = Math.max(0, railW - (visualX + visualW));
    const specularShift = Math.max(-22, Math.min(22, vx * 0.04));

    const scaleX = 1 + liftAmt * 0.035;
    const scaleY = 1 + liftAmt * 0.24;
    const liftY = -liftAmt * 2.2;
    const textScaleX = 1 + liftAmt * 0.065;
    const textScaleY = 1 + liftAmt * 0.095;
    const maskInsetY = Math.max(0, 4 * (1 - liftAmt));

    rail.style.setProperty("--pill-x", `${visualX.toFixed(2)}px`);
    rail.style.setProperty("--pill-w", `${visualW.toFixed(2)}px`);
    rail.style.setProperty("--pill-right-edge", `${(visualX + visualW).toFixed(2)}px`);
    rail.style.setProperty("--pill-clip-right", `${clipRight.toFixed(2)}px`);
    rail.style.setProperty("--pill-center-x", `${(visualX + visualW / 2).toFixed(2)}px`);
    rail.style.setProperty("--pill-spec-shift", `${specularShift.toFixed(2)}px`);
    rail.style.setProperty("--pill-scale-x", scaleX.toFixed(4));
    rail.style.setProperty("--pill-scale-y", scaleY.toFixed(4));
    rail.style.setProperty("--pill-lift-y", `${liftY.toFixed(2)}px`);
    rail.style.setProperty("--pill-text-scale-x", textScaleX.toFixed(4));
    rail.style.setProperty("--pill-text-scale-y", textScaleY.toFixed(4));
    rail.style.setProperty("--pill-mask-y", `${maskInsetY.toFixed(2)}px`);
    rail.style.setProperty("--pill-lift", liftAmt.toFixed(3));

    if (filterRef.current) {
      filterRef.current.setAttribute("width", `${railW + 40}`);
      filterRef.current.setAttribute("height", `${railH + 40}`);
    }
    if (feImageRef.current) {
      feImageRef.current.setAttribute("x", `${visualX.toFixed(2)}`);
      feImageRef.current.setAttribute("y", "0");
      feImageRef.current.setAttribute("width", `${visualW.toFixed(2)}`);
      feImageRef.current.setAttribute("height", `${railH.toFixed(2)}`);
    }
    if (mainDispRef.current) mainDispRef.current.setAttribute("scale", disp.toFixed(2));
    if (redDispRef.current) redDispRef.current.setAttribute("scale", (disp * 1.32).toFixed(2));
    if (blueDispRef.current) blueDispRef.current.setAttribute("scale", (disp * 0.68).toFixed(2));
  }, []);

  const stepPhysics = useCallback(
    (now: number) => {
      const prev = lastFrameTime.current ?? now - 16.67;
      lastFrameTime.current = now;
      const dt = Math.min(0.04, Math.max(0.001, (now - prev) / 1000));

      // Case A: Unified fast & silky auto-drag (move, swell, refract & settle happen together)
      const auto = autoDragRef.current;
      if (auto && !isDraggingRef.current) {
        const rawT = (now - auto.startTime) / auto.duration;
        const clampedT = Math.max(0, Math.min(1, rawT));

        const easedMove = easeInOutSine(clampedT);
        const nextX = auto.fromX + (auto.toX - auto.fromX) * easedMove;

        // Smoothly blend width across intermediate links into exact destination width
        const { width: interpW } = findNearestMetric(nextX + curW.current / 2);
        const blendedTargetW = interpW * (1 - easedMove) + auto.toW * easedMove;
        const nextW = curW.current + (blendedTargetW - curW.current) * (1 - Math.exp(-16 * dt));

        velX.current = (nextX - posX.current) / dt;
        posX.current = nextX;
        curW.current = nextW;
        targetX.current = auto.toX;
        targetW.current = auto.toW;

        // C-infinity sin²(πt) bell curve: zero slope at start AND end — never plops!
        const targetLift = smoothLiftBell(clampedT);
        lift.current += (targetLift - lift.current) * (1 - Math.exp(-18 * dt));

        const speedBoost = Math.min(7, Math.abs(velX.current) * 0.008);
        const desiredDisp = 3.2 + lift.current * 20 + speedBoost;
        dispScale.current += (desiredDisp - dispScale.current) * (1 - Math.exp(-16 * dt));

        applyVars(posX.current, curW.current, velX.current, lift.current, dispScale.current);

        // Seamless handoff into Case B settle when travel completes (NEVER hard-snap lift to 0!)
        if (rawT >= 1) {
          autoDragRef.current = null;
          velX.current *= 0.25;
        }

        rafId.current = window.requestAnimationFrame(stepPhysics);
        return;
      }

      // Case B: Manual drag or smooth critically-damped landing (exact zeta=1.0, zero plop!)
      const omega = isDraggingRef.current ? 17.5 : 13.0;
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
      const liftRate = desiredLift > lift.current ? 14 : 9.5;
      lift.current += (desiredLift - lift.current) * (1 - Math.exp(-liftRate * dt));

      const speedBoost = Math.min(7, Math.abs(velX.current) * 0.008);
      const desiredDisp = 3.2 + lift.current * 20 + speedBoost;
      dispScale.current += (desiredDisp - dispScale.current) * (1 - Math.exp(-14 * dt));

      applyVars(posX.current, curW.current, velX.current, lift.current, dispScale.current);

      const settled =
        !isDraggingRef.current &&
        remainingDist < 0.08 &&
        Math.abs(velX.current) < 0.25 &&
        Math.abs(targetW.current - curW.current) < 0.08 &&
        Math.abs(velW.current) < 0.25 &&
        lift.current < 0.002 &&
        Math.abs(dispScale.current - 3.2) < 0.05;

      if (settled) {
        posX.current = targetX.current;
        curW.current = targetW.current;
        velX.current = 0;
        velW.current = 0;
        lift.current = 0;
        dispScale.current = 3.2;
        applyVars(posX.current, curW.current, 0, 0, 3.2);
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
      lift.current = isDraggingRef.current ? 0.6 : 0;
      dispScale.current = isDraggingRef.current ? 10 : 2;
      applyVars(posX.current, curW.current, 0, lift.current, dispScale.current);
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

      // Crisp, fluid duration scaled gently by distance (340ms adjacent -> 490ms full-rail)
      const duration = Math.min(490, Math.max(340, 310 + distance * 0.42));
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
        applyVars(active.left, active.width, 0, 0, 3.2);
        setReady(true);
        return;
      }

      // If this route change came from a manual drag drop, just let Case B finish settling down smoothly!
      if (manualDropUrlRef.current === active.url) {
        manualDropUrlRef.current = null;
        targetX.current = active.left;
        targetW.current = active.width;
        schedulePhysics();
        return;
      }

      // If an auto-drag is already heading to this exact link, let it finish uninterrupted!
      if (autoDragRef.current && Math.abs(autoDragRef.current.toX - active.left) < 2) {
        return;
      }

      // Route changed programmatically (e.g. clicking footer link, hero CTA, or browser back):
      // auto-drag smoothly to the new active page!
      if (!isDraggingRef.current) {
        startAutoDragTo(active.left, active.width);
      }
    },
    [activeIndex, applyVars, links, ready, startAutoDragTo],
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
    document.fonts?.ready.then(() => {
      if (!autoDragRef.current && !isDraggingRef.current) measureLinks(true);
    });
    return () => ro.disconnect();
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

  /** Strictly constrain horizontal movement inside the page-link span [first.left, last.right - w] */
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

    // Normal click on any link: run full choreographed auto-drag!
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
    // Keyboard activation (Enter/Space) also runs the exact same auto-drag!
    navigateWithAutoDrag(idx, true);
  }

  const effectiveActiveIdx = isDragging && hoveredIdx !== null ? hoveredIdx : activeIndex;

  const renderLabelRow = (prefix: string) =>
    links.map((item, idx) => (
      <span
        key={`${prefix}-${item.label}`}
        className={`glass-nav-label${idx === effectiveActiveIdx ? " is-active" : ""}`}
      >
        {item.label}
      </span>
    ));

  return (
    <nav className="primary-nav" aria-label="Main navigation">
      {/* Optical Physics SVG Filter: Pixel-locked Snell's Law Refraction + Chromatic Dispersion + Micro-roughness */}
      <svg className="liquid-glass-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter
            ref={filterRef}
            id={filterId}
            filterUnits="userSpaceOnUse"
            x="-20"
            y="-20"
            width="680"
            height="100"
            colorInterpolationFilters="sRGB"
          >
            {refractionMapUrl && (
              <>
                <feFlood floodColor="#808080" floodOpacity="1" result="neutralField" />
                <feImage
                  ref={feImageRef}
                  href={refractionMapUrl}
                  x="0"
                  y="0"
                  width="96"
                  height="44"
                  preserveAspectRatio="none"
                  result="lensNormal"
                />
                <feComposite
                  in="lensNormal"
                  in2="neutralField"
                  operator="over"
                  result="refractMap"
                />
                <feDisplacementMap
                  ref={mainDispRef}
                  in="SourceGraphic"
                  in2="refractMap"
                  scale="3.2"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="dispMain"
                />
                <feDisplacementMap
                  ref={redDispRef}
                  in="SourceGraphic"
                  in2="refractMap"
                  scale="4.2"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="dispRedRaw"
                />
                <feColorMatrix
                  in="dispRedRaw"
                  type="matrix"
                  values="0 0 0 0 0.94  0 0 0 0 0.28  0 0 0 0 0.18  0 0 0 0.34 0"
                  result="dispRed"
                />
                <feDisplacementMap
                  ref={blueDispRef}
                  in="SourceGraphic"
                  in2="refractMap"
                  scale="2.2"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="dispBlueRaw"
                />
                <feColorMatrix
                  in="dispBlueRaw"
                  type="matrix"
                  values="0 0 0 0 0.10  0 0 0 0 0.56  0 0 0 0 0.98  0 0 0 0.36 0"
                  result="dispBlue"
                />
                <feMerge>
                  <feMergeNode in="dispBlue" />
                  <feMergeNode in="dispRed" />
                  <feMergeNode in="dispMain" />
                </feMerge>
              </>
            )}
          </filter>

          <filter id={grainId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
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
        <span
          className="glass-nav-rail-grain"
          style={{ filter: `url(#${grainId})` }}
          aria-hidden="true"
        />

        {/* Layer 1: Crisp un-distorted nav text outside the glass lens */}
        <div className="glass-nav-items glass-nav-outside-left" aria-hidden="true">
          {renderLabelRow("left")}
        </div>
        <div className="glass-nav-items glass-nav-outside-right" aria-hidden="true">
          {renderLabelRow("right")}
        </div>

        {/* Layer 2: Moving Liquid Glass Lens Body */}
        <div className="glass-lens-pill" aria-hidden="true">
          <span className="glass-lens-body" />
        </div>

        {/* Layer 3: Snell-Refracted & Magnified Text strictly inside the moving glass lens */}
        <div className="glass-lens-refract-mask" aria-hidden="true">
          <div
            className="glass-nav-items glass-nav-items-refracted"
            style={{ filter: `url(#${filterId})` }}
          >
            {renderLabelRow("refract")}
          </div>
        </div>

        {/* Layer 4: Grazing-Angle Fresnel Rim & Specular Highlight */}
        <div className="glass-lens-overlay" aria-hidden="true">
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
