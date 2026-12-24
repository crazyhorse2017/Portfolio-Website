import { useState, type CSSProperties } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type {
  GalleryArtwork,
  GalleryFloor,
  GalleryRoom,
  RoomDoorway,
  WallSide,
} from "../../data/glassLouvre";

interface SolidZone {
  start: number;
  length: number;
}

interface Floorplan3DProps {
  floors: GalleryFloor[];
  activeFloorIndex: number;
  onSelectFloor: (index: number) => void;
  onEnterRoom: (room: GalleryRoom, origin: { x: number; y: number }) => void;
  divingRoomId: string | null;
  phase: "blueprint" | "diving" | "interior" | "ascending";
  diveOrigin: { x: number; y: number };
}

/**
 * Returns the solid non-doorway span(s) along a wall so miniature preview
 * frames only hang on continuous glass wall sections and never over a doorway.
 */
function getSolidZones(doorway: RoomDoorway, side: WallSide): SolidZone[] {
  if (doorway.wall !== side) {
    return [{ start: 0, length: 100 }];
  }
  const dStart = Math.max(6, doorway.offset - doorway.width / 2);
  const dEnd = Math.min(94, doorway.offset + doorway.width / 2);
  const zones: SolidZone[] = [];
  if (dStart > 0) zones.push({ start: 0, length: dStart });
  if (dEnd < 100) zones.push({ start: dEnd, length: 100 - dEnd });
  return zones;
}

/**
 * Computes a single continuous clip-path polygon for a wall containing an
 * architectural doorway with a connected top lintel (top 30% of wall height),
 * keeping the top 1px specular rim completely unbroken across 0%..100%.
 */
function buildDoorwayClipPath(doorway: RoomDoorway, side: WallSide): string | undefined {
  if (doorway.wall !== side) return undefined;
  const dStart = Math.max(6, doorway.offset - doorway.width / 2);
  const dEnd = Math.min(94, doorway.offset + doorway.width / 2);

  if (side === "north" || side === "south") {
    // Top (0%) is 3D +Z rim; bottom (100%) is floor. Lintel occupies top 30%.
    return `polygon(0% 0%, 100% 0%, 100% 100%, ${dEnd}% 100%, ${dEnd}% 30%, ${dStart}% 30%, ${dStart}% 100%, 0% 100%)`;
  }

  // West/East walls: right (100%) is 3D +Z rim; left (0%) is floor. Lintel occupies rightmost 30% (70%..100%).
  return `polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% ${dEnd}%, 70% ${dEnd}%, 70% ${dStart}%, 0% ${dStart}%)`;
}

/**
 * Distributes representative wall-icon previews onto a room's back-facing solid
 * wall zones (North & East) with a strict geometric capacity cap per zone.
 * Never caps actual room artworks—unlimited photos can live inside any room.
 */
function assignArtworksToWalls(room: GalleryRoom): {
  north: Array<{ zone: SolidZone; items: GalleryArtwork[] }>;
  east: Array<{ zone: SolidZone; items: GalleryArtwork[] }>;
} {
  const northZones = getSolidZones(room.doorway, "north");
  const eastZones = getSolidZones(room.doorway, "east");

  const result = {
    north: northZones.map((zone) => ({ zone, items: [] as GalleryArtwork[] })),
    east: eastZones.map((zone) => ({ zone, items: [] as GalleryArtwork[] })),
  };

  if (room.artworks.length === 0) return result;

  type SlotRef = {
    wall: "north" | "east";
    idx: number;
    capacity: number;
  };

  const slots: SlotRef[] = [];

  northZones.forEach((zone, idx) => {
    const segUnits = (zone.length / 100) * room.layout.w;
    const capacity = segUnits < 11 ? 0 : Math.min(2, Math.max(1, Math.floor((segUnits - 2) / 10.5)));
    if (capacity > 0) slots.push({ wall: "north", idx, capacity });
  });

  eastZones.forEach((zone, idx) => {
    const segUnits = (zone.length / 100) * room.layout.h;
    const capacity = segUnits < 11 ? 0 : Math.min(2, Math.max(1, Math.floor((segUnits - 2) / 10.5)));
    if (capacity > 0) slots.push({ wall: "east", idx, capacity });
  });

  if (slots.length === 0) return result;

  const placed = slots.map(() => 0);
  let cursor = 0;
  let progressed = true;

  while (cursor < room.artworks.length && progressed) {
    progressed = false;
    for (let i = 0; i < slots.length && cursor < room.artworks.length; i++) {
      if (placed[i] < slots[i].capacity) {
        const ref = slots[i];
        result[ref.wall][ref.idx].items.push(room.artworks[cursor]);
        placed[i] += 1;
        cursor += 1;
        progressed = true;
      }
    }
  }

  return result;
}

export default function Floorplan3D({
  floors,
  activeFloorIndex,
  onSelectFloor,
  onEnterRoom,
  divingRoomId,
  phase,
  diveOrigin,
}: Floorplan3DProps) {
  const [hoveredRoomId, setHoveredRoomId] = useState<string | null>(null);
  const activeFloor = floors[activeFloorIndex] ?? floors[0];

  const hoveredRoom = activeFloor.rooms.find((room) => room.id === hoveredRoomId) ?? null;

  const canGoUp = activeFloorIndex < floors.length - 1;
  const canGoDown = activeFloorIndex > 0;

  const handleRoomTrigger = (room: GalleryRoom) => {
    if (phase !== "blueprint") return;
    const centerX = room.layout.x + room.layout.w / 2;
    const centerY = room.layout.y + room.layout.h / 2;
    onEnterRoom(room, { x: centerX, y: centerY });
  };

  const diveOffsetX = (50 - diveOrigin.x) * 1.15;
  const diveOffsetY = (50 - diveOrigin.y) * 1.15;

  const isDenseFloor = activeFloor.rooms.length >= 5;

  const stageStyle = {
    "--gl-floor-accent": activeFloor.accent,
    "--gl-dive-x": `${diveOffsetX}%`,
    "--gl-dive-y": `${diveOffsetY}%`,
    "--gl-hover-glow": hoveredRoom?.palette.glowA ?? activeFloor.accent,
  } as CSSProperties;

  return (
    <section
      className={`gl-blueprint-view gl-phase-${phase}${isDenseFloor ? " is-dense-floor" : ""}`}
      style={stageStyle}
      aria-label="Architectural gallery floorplan"
    >
      {/* Floor subheading & description */}
      <header className="gl-blueprint-header">
        <div className="gl-blueprint-title-group">
          <div>
            <h2 className="gl-blueprint-heading">{activeFloor.name}</h2>
            {activeFloor.subtitle && <p className="gl-blueprint-sub">{activeFloor.subtitle}</p>}
          </div>
        </div>
      </header>

      {/* Center 3D Isometric Extruded Glass Model + Borderless Vertical Right Rail */}
      <div className="gl-iso-stage">
        <div className="gl-iso-camera">
          {floors.map((floor, idx) => {
            const delta = idx - activeFloorIndex;
            const isActive = delta === 0;
            // Strictly 2 floors visible at once: active floor + single floor directly beneath it
            const isVisibleBelow = delta === -1;
            const isHiddenBelow = delta <= -2;
            const isAbove = delta >= 1;
            const slabStyle = {
              "--slab-delta": Math.max(-1, Math.min(1, delta)),
            } as CSSProperties;

            return (
              <div
                key={floor.id}
                className={`gl-floor-slab${isActive ? " is-active" : ""}${isVisibleBelow ? " is-below" : ""}${isHiddenBelow ? " is-hidden-below" : ""}${isAbove ? " is-above" : ""}`}
                style={slabStyle}
                aria-hidden={!isActive}
              >
                {/* Uniform neutral dark smoked-glass floor slab + all 4 extruded beveled side edges */}
                <div className="gl-slab-plate" aria-hidden="true" />
                <span className="gl-slab-thickness gl-slab-thickness-north" aria-hidden="true" />
                <span className="gl-slab-thickness gl-slab-thickness-south" aria-hidden="true" />
                <span className="gl-slab-thickness gl-slab-thickness-west" aria-hidden="true" />
                <span className="gl-slab-thickness gl-slab-thickness-east" aria-hidden="true" />

                {/* Recessed Connecting Corridors */}
                {floor.corridors.map((corridor, cIdx) => (
                  <div
                    key={`${floor.id}-corridor-${cIdx}`}
                    className="gl-corridor"
                    aria-hidden="true"
                    style={{
                      left: `${corridor.x}%`,
                      top: `${corridor.y}%`,
                      width: `${corridor.w}%`,
                      height: `${corridor.h}%`,
                    }}
                  />
                ))}

                {/* 8-Room Ring Center Courtyard: Minimalist Translucent Glass/Marble Greek Sculpture Pedestal */}
                {floor.centerCourtyard && (
                  <div
                    className="gl-courtyard"
                    aria-hidden="true"
                    style={{
                      left: `${floor.centerCourtyard.x}%`,
                      top: `${floor.centerCourtyard.y}%`,
                      width: `${floor.centerCourtyard.w}%`,
                      height: `${floor.centerCourtyard.h}%`,
                    }}
                  >
                    <span className="gl-courtyard-medallion" />
                    <div className="gl-plinth">
                      <span className="gl-plinth-face gl-plinth-north" />
                      <span className="gl-plinth-face gl-plinth-south" />
                      <span className="gl-plinth-face gl-plinth-west" />
                      <span className="gl-plinth-face gl-plinth-east" />
                      <span className="gl-plinth-cap" />
                      <span className="gl-sculpture-bust">
                        <svg viewBox="0 0 48 64" width="34" height="46" fill="none">
                          <defs>
                            <linearGradient id={`bust-${floor.id}`} x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor="rgba(255,255,255,0.82)" />
                              <stop offset="55%" stopColor="rgba(216,226,240,0.52)" />
                              <stop offset="100%" stopColor="rgba(148,163,184,0.34)" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M24 6C19.5 6 16.5 9.8 16.5 14.8C16.5 19.2 18.7 22.8 20.5 24.4L19.6 28.5C13.8 30.2 9.5 34.4 8.5 41.5L13.5 48.5H34.5L39.5 41.5C38.5 34.4 34.2 30.2 28.4 28.5L27.5 24.4C29.3 22.8 31.5 19.2 31.5 14.8C31.5 9.8 28.5 6 24 6Z"
                            fill={`url(#bust-${floor.id})`}
                            stroke="rgba(255,255,255,0.68)"
                            strokeWidth="1.2"
                          />
                          <path
                            d="M15 48.5H33L31.5 55.5H16.5L15 48.5Z"
                            fill="rgba(226,232,240,0.48)"
                            stroke="rgba(255,255,255,0.45)"
                            strokeWidth="1"
                          />
                        </svg>
                      </span>
                    </div>
                  </div>
                )}

                {/* Rooms with Single Lintel Doorway & Always-Mounted 3D Extruded Glass Walls */}
                {floor.rooms.map((room) => {
                  const isHovered = isActive && hoveredRoomId === room.id;
                  const isDivingTarget = divingRoomId === room.id;
                  const wallFrames = assignArtworksToWalls(room);

                  const doorway = room.doorway;
                  const isHorizontalDoor = doorway.wall === "north" || doorway.wall === "south";
                  const dStart = Math.max(6, doorway.offset - doorway.width / 2);
                  const dWidth = Math.min(94, doorway.offset + doorway.width / 2) - dStart;

                  const doorLeakStyle: CSSProperties = isHorizontalDoor
                    ? { left: `${dStart}%`, width: `${dWidth}%` }
                    : { top: `${dStart}%`, height: `${dWidth}%` };

                  const roomStyle = {
                    left: `${room.layout.x}%`,
                    top: `${room.layout.y}%`,
                    width: `${room.layout.w}%`,
                    height: `${room.layout.h}%`,
                    "--wall-h": `${room.layout.wallHeight}px`,
                    "--room-glow-a": room.palette.glowA,
                    "--room-glow-b": room.palette.glowB,
                    "--room-rim": room.palette.rim,
                    "--room-tint": room.palette.tint,
                  } as CSSProperties;

                  const northClip = buildDoorwayClipPath(doorway, "north");
                  const southClip = buildDoorwayClipPath(doorway, "south");
                  const westClip = buildDoorwayClipPath(doorway, "west");
                  const eastClip = buildDoorwayClipPath(doorway, "east");

                  return (
                    <div
                      key={room.id}
                      className={`gl-room${isHovered ? " is-hovered" : ""}${isDivingTarget ? " is-diving-target" : ""}`}
                      style={roomStyle}
                      onMouseEnter={() => isActive && setHoveredRoomId(room.id)}
                      onMouseLeave={() =>
                        isActive && setHoveredRoomId((prev) => (prev === room.id ? null : prev))
                      }
                      onClick={() => isActive && handleRoomTrigger(room)}
                    >
                      <button
                        type="button"
                        className="gl-room-floor"
                        tabIndex={isActive ? 0 : -1}
                        disabled={!isActive || phase !== "blueprint"}
                        onFocus={() => isActive && setHoveredRoomId(room.id)}
                        onBlur={() =>
                          isActive && setHoveredRoomId((prev) => (prev === room.id ? null : prev))
                        }
                        aria-label={`Enter ${room.title} room (${room.artworks.length} ${room.artworks.length === 1 ? "display" : "displays"})`}
                      >
                        <span className="gl-room-floor-glow" aria-hidden="true" />
                        <span className="gl-room-etch">
                          <span className="gl-room-name">{room.title}</span>
                        </span>
                      </button>

                      {/* Single doorway threshold ambient light leak */}
                      <span
                        className={`gl-door-leak gl-door-leak-${doorway.wall}`}
                        style={doorLeakStyle}
                        aria-hidden="true"
                      />

                      {/* 4 Continuous Extruded 3D Glass Walls (one carries the connected-lintel doorway) */}
                      <div className="gl-walls-shell" aria-hidden="true">
                        {/* North Wall (0..100% unbroken top rim) */}
                        <span
                          className="gl-wall gl-wall-north"
                          style={northClip ? { clipPath: northClip } : undefined}
                        >
                          {wallFrames.north.map((group, gIdx) =>
                            group.items.length > 0 ? (
                              <span
                                key={`n-z-${gIdx}`}
                                className="gl-wall-displays gl-wall-displays-horizontal"
                                style={{
                                  left: `${group.zone.start}%`,
                                  width: `${group.zone.length}%`,
                                }}
                              >
                                {group.items.map((art) => (
                                  <span key={art.id} className="gl-wall-frame">
                                    <img src={art.src} alt="" decoding="async" />
                                  </span>
                                ))}
                              </span>
                            ) : null
                          )}
                          {doorway.wall === "north" && (
                            <span
                              className="gl-door-architrave gl-door-architrave-h"
                              style={{ left: `${dStart}%`, width: `${dWidth}%` }}
                            />
                          )}
                        </span>

                        {/* South Wall (0..100% unbroken top rim) */}
                        <span
                          className="gl-wall gl-wall-south"
                          style={southClip ? { clipPath: southClip } : undefined}
                        >
                          {doorway.wall === "south" && (
                            <span
                              className="gl-door-architrave gl-door-architrave-h"
                              style={{ left: `${dStart}%`, width: `${dWidth}%` }}
                            />
                          )}
                        </span>

                        {/* West Wall (0..100% unbroken top rim) */}
                        <span
                          className="gl-wall gl-wall-west"
                          style={westClip ? { clipPath: westClip } : undefined}
                        >
                          {doorway.wall === "west" && (
                            <span
                              className="gl-door-architrave gl-door-architrave-v"
                              style={{ top: `${dStart}%`, height: `${dWidth}%` }}
                            />
                          )}
                        </span>

                        {/* East Wall (0..100% unbroken top rim) */}
                        <span
                          className="gl-wall gl-wall-east"
                          style={eastClip ? { clipPath: eastClip } : undefined}
                        >
                          {wallFrames.east.map((group, gIdx) =>
                            group.items.length > 0 ? (
                              <span
                                key={`e-z-${gIdx}`}
                                className="gl-wall-displays gl-wall-displays-vertical"
                                style={{
                                  top: `${group.zone.start}%`,
                                  height: `${group.zone.length}%`,
                                }}
                              >
                                {group.items.map((art) => (
                                  <span key={art.id} className="gl-wall-frame gl-wall-frame-east">
                                    <img src={art.src} alt="" decoding="async" />
                                  </span>
                                ))}
                              </span>
                            ) : null
                          )}
                          {doorway.wall === "east" && (
                            <span
                              className="gl-door-architrave gl-door-architrave-v"
                              style={{ top: `${dStart}%`, height: `${dWidth}%` }}
                            />
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Borderless Vertical Floor Rail along the right side */}
        {floors.length > 1 && (
          <aside className="gl-vertical-rail" aria-label="Gallery floor switcher">
            <button
              type="button"
              className="gl-rail-arrow"
              onClick={() => canGoUp && onSelectFloor(activeFloorIndex + 1)}
              disabled={!canGoUp || phase !== "blueprint"}
              aria-label="Go up one gallery floor"
              title="Upper floor"
            >
              <ChevronUp size={15} strokeWidth={2} aria-hidden="true" />
            </button>

            <div
              className="gl-rail-track"
              role="tablist"
              aria-orientation="vertical"
              aria-label="Gallery floors"
            >
              {[...floors]
                .map((floor, idx) => ({ floor, idx }))
                .reverse()
                .map(({ floor, idx }) => {
                  const isSelected = idx === activeFloorIndex;
                  return (
                    <button
                      key={floor.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-label={`${floor.shortLabel}: ${floor.name}`}
                      title={`${floor.shortLabel} — ${floor.name}`}
                      className={`gl-rail-dot-btn${isSelected ? " is-active" : ""}`}
                      onClick={() => phase === "blueprint" && onSelectFloor(idx)}
                      disabled={phase !== "blueprint"}
                    >
                      <span className="gl-rail-dot" aria-hidden="true" />
                    </button>
                  );
                })}
            </div>

            <button
              type="button"
              className="gl-rail-arrow"
              onClick={() => canGoDown && onSelectFloor(activeFloorIndex - 1)}
              disabled={!canGoDown || phase !== "blueprint"}
              aria-label="Go down one gallery floor"
              title="Lower floor"
            >
              <ChevronDown size={15} strokeWidth={2} aria-hidden="true" />
            </button>
          </aside>
        )}
      </div>
    </section>
  );
}
