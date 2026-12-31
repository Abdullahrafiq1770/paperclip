export interface Area { width: number; height: number }
export interface WindowState {
  status: "open" | "hidden" | "closed";
  x: number; y: number; w: number; h: number; z: number;
  zoomed?: boolean;
}
export type Layout = Record<string, WindowState>;

export const MENU_BAR = 32;
const DOCK = 96;
const WIDGETS = 316;
const GAP = 14;

/** Three windows side by side with the widgets, none covering another. */
export function defaultLayout(area: Area): Layout {
  const left = WIDGETS + GAP;
  const top = MENU_BAR + GAP;
  const width = area.width - left - GAP;
  const height = area.height - top - DOCK - GAP;
  const upper = Math.round(height * 0.52);
  const lower = height - upper - GAP;
  const half = Math.round(width * 0.56);
  const base = { status: "open" as const };
  return {
    pickups: { ...base, x: left, y: top, w: width, h: upper, z: 1 },
    needsYou: { ...base, x: left, y: top + upper + GAP, w: half, h: lower, z: 3 },
    team: { ...base, x: left + half + GAP, y: top + upper + GAP, w: width - half - GAP, h: lower, z: 2 },
    // Where an app that has no window yet opens.
    spare: { status: "closed", x: left + Math.round(width * 0.12), y: top + 40, w: Math.min(720, width), h: Math.min(520, height), z: 0 },
  };
}

/** Keeps a window usable and its title bar reachable on any screen size. */
export function keepOnScreen(state: WindowState, area: Area): WindowState {
  const w = Math.min(Math.max(state.w, 300), area.width - 16);
  const h = Math.min(Math.max(state.h, 180), area.height - MENU_BAR - 16);
  return {
    ...state, w, h,
    x: Math.min(Math.max(state.x, 90 - w), area.width - 90),
    y: Math.min(Math.max(state.y, MENU_BAR), area.height - DOCK - 32),
  };
}

export function readLayout(key: string | undefined): Layout | null {
  if (!key) return null;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return null;
    const valid = Object.values(saved).every((entry) =>
      entry && typeof entry === "object" && ["x", "y", "w", "h", "z"].every((field) => Number.isFinite((entry as Record<string, unknown>)[field])));
    return valid ? (saved as Layout) : null;
  } catch {
    return null;
  }
}
