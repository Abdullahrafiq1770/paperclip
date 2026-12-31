export interface DesktopConfig {
  /** How many pickups the owner wants within the window below. */
  pickupTarget: number;
  /** Length of the rolling window, in days. */
  pickupTargetDays: number;
}

export const DEFAULT_CONFIG: DesktopConfig = { pickupTarget: 50, pickupTargetDays: 90 };

function wholeNumber(value: unknown, fallback: number, max: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 1
    ? Math.min(Math.floor(value), max)
    : fallback;
}

export function readConfig(raw: Record<string, unknown> | null | undefined): DesktopConfig {
  return {
    pickupTarget: wholeNumber(raw?.pickupTarget, DEFAULT_CONFIG.pickupTarget, 100_000),
    pickupTargetDays: wholeNumber(raw?.pickupTargetDays, DEFAULT_CONFIG.pickupTargetDays, 366),
  };
}
