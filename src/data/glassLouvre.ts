import type {
  CmsGalleryDisplay,
  CmsGalleryFloor,
  CmsGalleryMood,
  CmsGalleryRoom,
} from "../types/content";

export type ArtworkAspect = "landscape" | "portrait" | "square";

export type WallSide = "north" | "south" | "east" | "west";

export interface RoomDoorway {
  wall: WallSide;
  /** Center position along the wall in percent (20-80) */
  offset: number;
  /** Doorway opening width in percent of the wall length (16-36) */
  width: number;
}

export interface RoomPalette {
  /** Deep room backdrop color */
  base: string;
  /** Primary ambient light bleed behind glass */
  glowA: string;
  /** Secondary ambient light bleed behind glass */
  glowB: string;
  /** Specular tint for wall rim glow on hover/active */
  rim: string;
  /** Subtle glass wall tint */
  tint: string;
}

export interface ArtworkCredit {
  author: string;
  source: string;
  url: string;
}

export interface GalleryArtwork {
  id: string;
  title: string;
  category: string;
  aspect: ArtworkAspect;
  src: string;
  alt: string;
  craftNote: string;
  beforeSrc?: string;
  beforeLabel?: string;
  afterLabel?: string;
  credit?: ArtworkCredit;
  isPlaceholder?: boolean;
}

export interface GalleryRoom {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  /** Coordinates on the 100x100 architectural floor slab */
  layout: {
    x: number;
    y: number;
    w: number;
    h: number;
    wallHeight: number;
  };
  /** Single architectural doorway with connected lintel on an inner corridor-facing wall */
  doorway: RoomDoorway;
  palette: RoomPalette;
  artworks: GalleryArtwork[];
}

export interface FloorCorridor {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CenterCourtyard {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GalleryFloor {
  id: string;
  level: number;
  shortLabel: string;
  name: string;
  subtitle: string;
  accent: string;
  corridors: FloorCorridor[];
  /** Present on 8-room 3x3 ring layouts: minimalist marble/glass sculpture pedestal in the center courtyard */
  centerCourtyard?: CenterCourtyard;
  rooms: GalleryRoom[];
}

const MOOD_PALETTES: Record<CmsGalleryMood, RoomPalette> = {
  cyan: {
    base: "#07131a",
    glowA: "#0ea5e9",
    glowB: "#d97706",
    rim: "#7dd3fc",
    tint: "rgba(56, 189, 248, 0.12)",
  },
  olive: {
    base: "#0b110c",
    glowA: "#4d7c3f",
    glowB: "#78713a",
    rim: "#a3c98d",
    tint: "rgba(116, 158, 98, 0.12)",
  },
  amber: {
    base: "#0e1015",
    glowA: "#f59e0b",
    glowB: "#64748b",
    rim: "#fcd34d",
    tint: "rgba(245, 158, 11, 0.11)",
  },
  gold: {
    base: "#120e07",
    glowA: "#eab308",
    glowB: "#ea580c",
    rim: "#fde047",
    tint: "rgba(234, 179, 8, 0.12)",
  },
  "teal-violet": {
    base: "#090c14",
    glowA: "#14b8a6",
    glowB: "#8b5cf6",
    rim: "#5eead4",
    tint: "rgba(45, 212, 191, 0.12)",
  },
  cobalt: {
    base: "#070c18",
    glowA: "#3b82f6",
    glowB: "#f97316",
    rim: "#93c5fd",
    tint: "rgba(59, 130, 246, 0.13)",
  },
  neon: {
    base: "#0e0814",
    glowA: "#ec4899",
    glowB: "#06b6d4",
    rim: "#f472b6",
    tint: "rgba(236, 72, 153, 0.11)",
  },
  ember: {
    base: "#130906",
    glowA: "#f97316",
    glowB: "#dc2626",
    rim: "#fdba74",
    tint: "rgba(249, 115, 22, 0.13)",
  },
  crimson: {
    base: "#120709",
    glowA: "#ef4444",
    glowB: "#f59e0b",
    rim: "#fca5a5",
    tint: "rgba(239, 68, 68, 0.12)",
  },
  slate: {
    base: "#0b0e14",
    glowA: "#94a3b8",
    glowB: "#38bdf8",
    rim: "#cbd5e1",
    tint: "rgba(148, 163, 184, 0.1)",
  },
};

const MOOD_CYCLE: CmsGalleryMood[] = [
  "cyan",
  "olive",
  "amber",
  "gold",
  "teal-violet",
  "cobalt",
  "neon",
  "ember",
  "crimson",
  "slate",
];

const ACCENT_PRESETS: Record<string, string> = {
  sky: "#38bdf8",
  teal: "#2dd4bf",
  ember: "#fb923c",
  amber: "#f59e0b",
  violet: "#a78bfa",
  rose: "#f472b6",
  olive: "#84cc16",
  slate: "#94a3b8",
};

const DEFAULT_FLOOR_ACCENTS = ["#38bdf8", "#2dd4bf", "#fb923c", "#a78bfa", "#f472b6", "#facc15"];

function slugify(value: string | undefined): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function resolveAccent(raw: string | undefined, floorIndex: number): string {
  const clean = typeof raw === "string" ? raw.trim() : "";
  if (!clean) {
    return DEFAULT_FLOOR_ACCENTS[floorIndex % DEFAULT_FLOOR_ACCENTS.length];
  }
  const key = clean.toLowerCase();
  if (key in ACCENT_PRESETS) return ACCENT_PRESETS[key];
  if (clean.startsWith("#") || clean.startsWith("rgb") || clean.startsWith("oklch")) {
    return clean;
  }
  return DEFAULT_FLOOR_ACCENTS[floorIndex % DEFAULT_FLOOR_ACCENTS.length];
}

function resolvePalette(mood: CmsGalleryMood | undefined, fallbackIndex: number): RoomPalette {
  if (mood && mood in MOOD_PALETTES) {
    return MOOD_PALETTES[mood];
  }
  return MOOD_PALETTES[MOOD_CYCLE[fallbackIndex % MOOD_CYCLE.length]];
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Generates crisp, atmospheric darkroom study plates for displays awaiting
 * final image uploads. Replace via Pages CMS at any time.
 */
export function createStudyPlate({
  title,
  code,
  aspect,
  bgA,
  bgB,
  accentA,
  accentB,
  variant = "final",
}: {
  title: string;
  code: string;
  aspect: ArtworkAspect;
  bgA: string;
  bgB: string;
  accentA: string;
  accentB: string;
  variant?: "final" | "raw";
}): string {
  const safeTitle = escapeXml(title);
  const safeCode = escapeXml(code);
  const dims =
    aspect === "portrait"
      ? { w: 900, h: 1200 }
      : aspect === "square"
        ? { w: 1080, h: 1080 }
        : { w: 1440, h: 900 };

  const cx1 = Math.round(dims.w * 0.34);
  const cy1 = Math.round(dims.h * 0.42);
  const cx2 = Math.round(dims.w * 0.72);
  const cy2 = Math.round(dims.h * 0.64);
  const r1 = Math.round(Math.min(dims.w, dims.h) * 0.46);
  const r2 = Math.round(Math.min(dims.w, dims.h) * 0.38);

  const saturationNote = variant === "raw" ? "ORIGINAL PLATE" : "STUDY PLATE";
  const c1 = variant === "raw" ? "#4b5563" : accentA;
  const c2 = variant === "raw" ? "#374151" : accentB;
  const b1 = variant === "raw" ? "#15171c" : bgA;
  const b2 = variant === "raw" ? "#0d0f13" : bgB;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dims.w} ${dims.h}" width="${dims.w}" height="${dims.h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${b1}"/>
      <stop offset="100%" stop-color="${b2}"/>
    </linearGradient>
    <radialGradient id="g1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${c1}" stop-opacity="${variant === "raw" ? "0.28" : "0.62"}"/>
      <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${c2}" stop-opacity="${variant === "raw" ? "0.22" : "0.48"}"/>
      <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(255,255,255,0.045)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <rect width="100%" height="100%" fill="url(#grid)"/>
  <circle cx="${cx1}" cy="${cy1}" r="${r1}" fill="url(#g1)"/>
  <circle cx="${cx2}" cy="${cy2}" r="${r2}" fill="url(#g2)"/>
  <rect x="44" y="44" width="${dims.w - 88}" height="${dims.h - 88}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
  <path d="M 44 92 L 44 44 L 92 44 M ${dims.w - 92} 44 L ${dims.w - 44} 44 L ${dims.w - 44} 92 M 44 ${dims.h - 92} L 44 ${dims.h - 44} L 92 ${dims.h - 44} M ${dims.w - 92} ${dims.h - 44} L ${dims.w - 44} ${dims.h - 44} L ${dims.w - 44} ${dims.h - 92}" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.5"/>
  <line x1="${Math.round(dims.w * 0.5) - 18}" y1="${Math.round(dims.h * 0.5)}" x2="${Math.round(dims.w * 0.5) + 18}" y2="${Math.round(dims.h * 0.5)}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
  <line x1="${Math.round(dims.w * 0.5)}" y1="${Math.round(dims.h * 0.5) - 18}" x2="${Math.round(dims.w * 0.5)}" y2="${Math.round(dims.h * 0.5) + 18}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
  <text x="76" y="96" fill="rgba(255,255,255,0.55)" font-family="ui-monospace, monospace" font-size="18" letter-spacing="3">${safeCode} // ${saturationNote}</text>
  <text x="76" y="${dims.h - 110}" fill="rgba(255,255,255,0.92)" font-family="system-ui, -apple-system, sans-serif" font-size="40" font-weight="600">${safeTitle}</text>
  <text x="76" y="${dims.h - 72}" fill="rgba(255,255,255,0.52)" font-family="ui-monospace, monospace" font-size="16">UPLOAD PHOTO IN PAGES CMS</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

interface ComputedRoomSlot {
  layout: GalleryRoom["layout"];
  doorway: RoomDoorway;
}

interface FloorGeometry {
  corridors: FloorCorridor[];
  centerCourtyard?: CenterCourtyard;
  slots: ComputedRoomSlot[];
}

/**
 * Dynamic 1-to-9 room architectural floorplan generator.
 * Every room receives exactly ONE doorway placed cleanly on its inner
 * corridor-facing wall (with a connected top lintel), while the other
 * three walls stay solid, continuous tinted glass planes.
 *
 *   1 room:  1x1 (full slab)
 *   2 rooms: 2x1
 *   3 rooms: 2x2 with one room spanning 2 cells (1 large + 2 smaller)
 *   4 rooms: 2x2
 *   5 rooms: 3x2 with bottom 2 cells merged into 1 wide room
 *   6 rooms: 3x2
 *   7 rooms: 3x3 with bottom 3 cells merged into 1 wide gallery hall
 *   8 rooms: 3x3 ring with center courtyard + Greek sculpture pedestal
 *   9 rooms: 3x3
 */
function generateFloorGeometry(roomCount: number): FloorGeometry {
  const n = Math.max(1, Math.min(9, roomCount));

  if (n === 1) {
    return {
      corridors: [{ x: 36, y: 90, w: 28, h: 6 }],
      slots: [
        {
          layout: { x: 8, y: 8, w: 84, h: 82, wallHeight: 56 },
          doorway: { wall: "south", offset: 50, width: 22 },
        },
      ],
    };
  }

  if (n === 2) {
    return {
      corridors: [{ x: 45.5, y: 8, w: 9, h: 84 }],
      slots: [
        {
          layout: { x: 6, y: 8, w: 39.5, h: 84, wallHeight: 56 },
          doorway: { wall: "east", offset: 50, width: 22 },
        },
        {
          layout: { x: 54.5, y: 8, w: 39.5, h: 84, wallHeight: 56 },
          doorway: { wall: "west", offset: 50, width: 22 },
        },
      ],
    };
  }

  if (n === 3) {
    return {
      corridors: [
        { x: 6, y: 46, w: 88, h: 8 },
        { x: 46, y: 6, w: 8, h: 40 },
      ],
      slots: [
        {
          layout: { x: 6, y: 6, w: 40, h: 40, wallHeight: 54 },
          doorway: { wall: "south", offset: 50, width: 28 },
        },
        {
          layout: { x: 54, y: 6, w: 40, h: 40, wallHeight: 54 },
          doorway: { wall: "south", offset: 50, width: 28 },
        },
        {
          layout: { x: 6, y: 54, w: 88, h: 40, wallHeight: 54 },
          doorway: { wall: "north", offset: 50, width: 18 },
        },
      ],
    };
  }

  if (n === 4) {
    return {
      corridors: [
        { x: 46, y: 6, w: 8, h: 88 },
        { x: 6, y: 46, w: 88, h: 8 },
      ],
      slots: [
        {
          layout: { x: 6, y: 6, w: 40, h: 40, wallHeight: 54 },
          doorway: { wall: "east", offset: 50, width: 28 },
        },
        {
          layout: { x: 54, y: 6, w: 40, h: 40, wallHeight: 54 },
          doorway: { wall: "south", offset: 50, width: 28 },
        },
        {
          layout: { x: 6, y: 54, w: 40, h: 40, wallHeight: 54 },
          doorway: { wall: "north", offset: 50, width: 28 },
        },
        {
          layout: { x: 54, y: 54, w: 40, h: 40, wallHeight: 54 },
          doorway: { wall: "west", offset: 50, width: 28 },
        },
      ],
    };
  }

  if (n === 5) {
    // 3x2 grid with bottom-right 2 cells merged into 1 wide room
    return {
      corridors: [{ x: 5, y: 46, w: 90, h: 8 }],
      slots: [
        {
          layout: { x: 5, y: 5, w: 26.67, h: 41, wallHeight: 50 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 36.67, y: 5, w: 26.67, h: 41, wallHeight: 50 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 68.33, y: 5, w: 26.67, h: 41, wallHeight: 50 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 5, y: 54, w: 26.67, h: 41, wallHeight: 50 },
          doorway: { wall: "north", offset: 50, width: 34 },
        },
        {
          layout: { x: 36.67, y: 54, w: 58.33, h: 41, wallHeight: 50 },
          doorway: { wall: "north", offset: 50, width: 22 },
        },
      ],
    };
  }

  if (n === 6) {
    // 3x2 full grid
    return {
      corridors: [{ x: 5, y: 46, w: 90, h: 8 }],
      slots: [
        {
          layout: { x: 5, y: 5, w: 26.67, h: 41, wallHeight: 50 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 36.67, y: 5, w: 26.67, h: 41, wallHeight: 50 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 68.33, y: 5, w: 26.67, h: 41, wallHeight: 50 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 5, y: 54, w: 26.67, h: 41, wallHeight: 50 },
          doorway: { wall: "north", offset: 50, width: 34 },
        },
        {
          layout: { x: 36.67, y: 54, w: 26.67, h: 41, wallHeight: 50 },
          doorway: { wall: "north", offset: 50, width: 34 },
        },
        {
          layout: { x: 68.33, y: 54, w: 26.67, h: 41, wallHeight: 50 },
          doorway: { wall: "north", offset: 50, width: 34 },
        },
      ],
    };
  }

  if (n === 7) {
    // 3x3 grid with bottom 3 cells merged into 1 wide gallery hall
    return {
      corridors: [
        { x: 4.5, y: 31.17, w: 91, h: 5.5 },
        { x: 4.5, y: 63.33, w: 91, h: 5.5 },
      ],
      slots: [
        {
          layout: { x: 4.5, y: 4.5, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 36.5, y: 4.5, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 68.5, y: 4.5, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 4.5, y: 36.67, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "north", offset: 50, width: 34 },
        },
        {
          layout: { x: 36.5, y: 36.67, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "north", offset: 50, width: 34 },
        },
        {
          layout: { x: 68.5, y: 36.67, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "north", offset: 50, width: 34 },
        },
        {
          layout: { x: 4.5, y: 68.83, w: 91, h: 26.67, wallHeight: 46 },
          doorway: { wall: "north", offset: 50, width: 16 },
        },
      ],
    };
  }

  if (n === 8) {
    // 3x3 ring with open center courtyard housing a Greek sculpture pedestal
    return {
      corridors: [
        { x: 4.5, y: 31.17, w: 91, h: 5.5 },
        { x: 4.5, y: 63.33, w: 91, h: 5.5 },
        { x: 31.5, y: 31.17, w: 5, h: 37.66 },
        { x: 63.5, y: 31.17, w: 5, h: 37.66 },
      ],
      centerCourtyard: { x: 36.5, y: 36.67, w: 27, h: 26.67 },
      slots: [
        {
          layout: { x: 4.5, y: 4.5, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 36.5, y: 4.5, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 68.5, y: 4.5, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "south", offset: 50, width: 34 },
        },
        {
          layout: { x: 4.5, y: 36.67, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "east", offset: 50, width: 34 },
        },
        {
          layout: { x: 68.5, y: 36.67, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "west", offset: 50, width: 34 },
        },
        {
          layout: { x: 4.5, y: 68.83, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "north", offset: 50, width: 34 },
        },
        {
          layout: { x: 36.5, y: 68.83, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "north", offset: 50, width: 34 },
        },
        {
          layout: { x: 68.5, y: 68.83, w: 27, h: 26.67, wallHeight: 46 },
          doorway: { wall: "north", offset: 50, width: 34 },
        },
      ],
    };
  }

  // n === 9 (3x3 full grid)
  return {
    corridors: [
      { x: 4.5, y: 31.17, w: 91, h: 5.5 },
      { x: 4.5, y: 63.33, w: 91, h: 5.5 },
    ],
    slots: [
      {
        layout: { x: 4.5, y: 4.5, w: 27, h: 26.67, wallHeight: 44 },
        doorway: { wall: "south", offset: 50, width: 34 },
      },
      {
        layout: { x: 36.5, y: 4.5, w: 27, h: 26.67, wallHeight: 44 },
        doorway: { wall: "south", offset: 50, width: 34 },
      },
      {
        layout: { x: 68.5, y: 4.5, w: 27, h: 26.67, wallHeight: 44 },
        doorway: { wall: "south", offset: 50, width: 34 },
      },
      {
        layout: { x: 4.5, y: 36.67, w: 27, h: 26.67, wallHeight: 44 },
        doorway: { wall: "south", offset: 50, width: 34 },
      },
      {
        layout: { x: 36.5, y: 36.67, w: 27, h: 26.67, wallHeight: 44 },
        doorway: { wall: "south", offset: 50, width: 34 },
      },
      {
        layout: { x: 68.5, y: 36.67, w: 27, h: 26.67, wallHeight: 44 },
        doorway: { wall: "south", offset: 50, width: 34 },
      },
      {
        layout: { x: 4.5, y: 68.83, w: 27, h: 26.67, wallHeight: 44 },
        doorway: { wall: "north", offset: 50, width: 34 },
      },
      {
        layout: { x: 36.5, y: 68.83, w: 27, h: 26.67, wallHeight: 44 },
        doorway: { wall: "north", offset: 50, width: 34 },
      },
      {
        layout: { x: 68.5, y: 68.83, w: 27, h: 26.67, wallHeight: 44 },
        doorway: { wall: "north", offset: 50, width: 34 },
      },
    ],
  };
}

function toRoomCode(level: number, roomIndex: number): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const suffix =
    roomIndex < letters.length
      ? letters[roomIndex]
      : `${letters[Math.floor(roomIndex / 26) - 1]}${letters[roomIndex % 26]}`;
  return `${level}${suffix}`;
}

function normalizeDisplay(
  display: CmsGalleryDisplay,
  roomCode: string,
  displayIndex: number,
  palette: RoomPalette
): GalleryArtwork {
  const code = `${roomCode}-${String(displayIndex + 1).padStart(2, "0")}`;
  const aspect: ArtworkAspect =
    display.aspect === "portrait" || display.aspect === "square" ? display.aspect : "landscape";

  const finalUrl = display.finalImage?.trim() || "";
  const originalUrl = display.originalImage?.trim() || "";

  let src = finalUrl || originalUrl;
  const beforeSrc: string | undefined = finalUrl && originalUrl ? originalUrl : undefined;
  let isPlaceholder = false;

  if (!src) {
    isPlaceholder = true;
    src = createStudyPlate({
      title: display.title || "Untitled Display",
      code,
      aspect,
      bgA: palette.base,
      bgB: "#06080f",
      accentA: palette.glowA,
      accentB: palette.glowB,
      variant: "final",
    });
  }

  const credit: ArtworkCredit | undefined =
    display.creditAuthor && display.creditUrl
      ? {
          author: display.creditAuthor.trim(),
          source: display.creditSource?.trim() || "Source",
          url: display.creditUrl.trim(),
        }
      : undefined;

  return {
    id: `${slugify(roomCode)}-${slugify(display.title || "piece")}-${displayIndex + 1}`,
    title: display.title?.trim() || `Display ${displayIndex + 1}`,
    category: display.category?.trim() || "Photo Edit",
    aspect,
    src,
    beforeSrc,
    beforeLabel: display.originalLabel?.trim() || "Original",
    afterLabel: display.finalLabel?.trim() || "Final Edit",
    alt: display.alt?.trim() || display.title?.trim() || "Gallery photograph",
    craftNote: display.craftNote?.trim() || "",
    credit,
    isPlaceholder,
  };
}

/**
 * Converts Pages CMS `floors` frontmatter into auto-laid-out 3D Glass Louvre
 * floorplans supporting 1–9 rooms per floor with zero placeholder Open Wings.
 */
export function buildGalleryFloorsFromCms(
  cmsFloors: CmsGalleryFloor[] | undefined
): GalleryFloor[] {
  const sourceFloors = (cmsFloors && cmsFloors.length > 0 ? cmsFloors : DEFAULT_CMS_FLOORS).filter(
    (floor) => Array.isArray(floor.rooms) && floor.rooms.length > 0
  );

  const effectiveFloors = sourceFloors.length > 0 ? sourceFloors : DEFAULT_CMS_FLOORS;

  return effectiveFloors.map((floor, floorIdx) => {
    const level = floorIdx + 1;
    const rawRooms: CmsGalleryRoom[] = (floor.rooms ?? []).slice(0, 9);

    const { corridors, centerCourtyard, slots } = generateFloorGeometry(rawRooms.length);

    const rooms: GalleryRoom[] = rawRooms.map((rawRoom, roomIdx) => {
      const code = toRoomCode(level, roomIdx);
      const palette = resolvePalette(rawRoom.mood, floorIdx * 4 + roomIdx);
      const slot = slots[roomIdx];

      const rawDisplays = rawRoom.displays ?? [];
      const artworks: GalleryArtwork[] =
        rawDisplays.length > 0
          ? rawDisplays.map((d, dIdx) => normalizeDisplay(d, code, dIdx, palette))
          : [
              normalizeDisplay(
                {
                  title: rawRoom.title || `Room ${code}`,
                  category: "Collection",
                  aspect: "landscape",
                  craftNote: "Add displays to this room in Pages CMS.",
                },
                code,
                0,
                palette
              ),
            ];

      return {
        id: `floor-${level}-${slugify(rawRoom.title || code)}-${roomIdx}`,
        code,
        title: rawRoom.title?.trim() || `Room ${code}`,
        subtitle: rawRoom.subtitle?.trim() || "",
        layout: slot.layout,
        doorway: slot.doorway,
        palette,
        artworks,
      };
    });

    return {
      id: `floor-${level}-${slugify(floor.name || `level-${level}`)}`,
      level,
      shortLabel: `L${level}`,
      name: floor.name?.trim() || `Floor ${level}`,
      subtitle: floor.subtitle?.trim() || "",
      accent: resolveAccent(floor.accent, floorIdx),
      corridors,
      centerCourtyard,
      rooms,
    };
  });
}

/**
 * Fallback seed used only if content/pages/photo-editing.mdx has no `floors` configured.
 */
const DEFAULT_CMS_FLOORS: CmsGalleryFloor[] = [
  {
    name: "Photo Manipulation & Composites",
    subtitle: "Multi-plate composites, forced perspective, lighting matches, and key visuals.",
    accent: "sky",
    rooms: [
      {
        title: "Surreal & Concept",
        subtitle: "Forced perspective & scale illusions",
        mood: "cyan",
        displays: [
          {
            title: "Cardboard Box Mini Pool",
            category: "Surreal Composite",
            aspect: "square",
            craftNote:
              "Perspective-warped pool tile layers inside an open corrugated box in GIMP, painted water caustics onto the inner flaps, and matched midday shadow hardness.",
            creditAuthor: "Unsplash Stock Plates",
            creditSource: "Unsplash",
            creditUrl: "https://unsplash.com",
          },
        ],
      },
      {
        title: "Dark & Atmospheric",
        subtitle: "Horror, fog & silhouette scenes",
        mood: "olive",
        displays: [
          {
            title: "Abandoned Hallway Wendigo",
            category: "Dark Composite",
            aspect: "portrait",
            craftNote:
              "Isolated the silhouette in GIMP, recessed it behind layered depth fog, and pushed bruised olive-green shadows with a cold backlight along the concrete doorframe.",
            creditAuthor: "Unsplash Corridor Plate",
            creditSource: "Unsplash",
            creditUrl: "https://unsplash.com",
          },
        ],
      },
      {
        title: "Architectural Scenes",
        subtitle: "Urban structures & lighting builds",
        mood: "amber",
        displays: [
          {
            title: "Omni Parking Garage",
            category: "Scene Composite",
            aspect: "landscape",
            craftNote:
              "Cleaned concrete stanchions, added damp floor reflections with vertical motion blur, and balanced sodium-vapor ceiling lamps against cool deck shadows.",
            creditAuthor: "Unsplash Architecture Plate",
            creditSource: "Unsplash",
            creditUrl: "https://unsplash.com",
          },
        ],
      },
      {
        title: "Commercial & Key Art",
        subtitle: "Automotive & product advertising",
        mood: "gold",
        displays: [
          {
            title: "Yellow Mustang Ad",
            category: "Ad Composite",
            aspect: "landscape",
            craftNote:
              "Retouched stray curb reflections off the body panels, added radial wheel spin and directional asphalt blur, and grounded the chassis with dual-layer contact shadows.",
            creditAuthor: "Unsplash Automotive Plate",
            creditSource: "Unsplash",
            creditUrl: "https://unsplash.com",
          },
        ],
      },
    ],
  },
];

export const GLASS_LOUVRE_FLOORS: GalleryFloor[] = buildGalleryFloorsFromCms(DEFAULT_CMS_FLOORS);
