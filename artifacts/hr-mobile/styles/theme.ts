/**
 * styles/theme.ts — single entry point for the HireReel design system.
 * Re-exports everything from constants/theme.ts so you can import from
 * either path. Prefer this path in new code.
 *
 * Usage:
 *   import { BRAND, light, dark, TAB_BAR_H } from "@/styles/theme";
 */
export { BRAND, BRAND_START, BRAND_END, light, dark, TAB_BAR_H } from "@/constants/theme";

/** Semantic role aliases so call-sites don't need to know light/dark directly */
export { useHireReelTheme } from "@/hooks/useHireReelTheme";
export type { HRTheme } from "@/hooks/useHireReelTheme";
