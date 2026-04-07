/**
 * Centralized brand & UI design tokens for HireReel.
 * Use these instead of repeating hex values across screens.
 */

export const BRAND: [string, string] = ["#5334FE", "#F530FF"];
export const BRAND_START = "#5334FE";
export const BRAND_END   = "#F530FF";

/* ── Light theme (Figma spec) ─────────────────────────────────── */
export const light = {
  bg:      "#F0F2FA",
  card:    "#FFFFFF",
  card2:   "#F5F7FF",
  text1:   "#1A1535",
  text2:   "#7A7A9A",
  text3:   "#A0A0BC",
  border:  "#EAEAF2",
  inputBg: "#F5F5FA",
  purple:  "#5334FE",
  green:   "#27AE60",
  red:     "#EF4444",
} as const;

/* ── Dark theme ───────────────────────────────────────────────── */
export const dark = {
  bg:      "#0A0F2E",
  bg2:     "#080B1A",
  card:    "#12173A",
  card2:   "#0E1330",
  text1:   "#FFFFFF",
  text2:   "rgba(255,255,255,0.55)",
  text3:   "rgba(255,255,255,0.35)",
  border:  "rgba(255,255,255,0.10)",
  inputBg: "rgba(255,255,255,0.06)",
  purple:  "#7B6FFF",
  green:   "#27AE60",
  red:     "#FF4D6D",
} as const;

/* ── Tab bar heights ──────────────────────────────────────────── */
import { Platform } from "react-native";
export const TAB_BAR_H = Platform.OS === "web" ? 84 : 60;
