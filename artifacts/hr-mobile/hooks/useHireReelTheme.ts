import { useTheme } from "@/context/ThemeContext";

export interface HRTheme {
  isDark: boolean;
  bg: string;
  card: string;
  card2: string;
  text1: string;
  text2: string;
  text3: string;
  border: string;
  divider: string;
  purple: string;
  green: string;
  iconBg: string;
  inputBg: string;
  backCircle: string;
}

const LIGHT: HRTheme = {
  isDark: false,
  bg: "#F0F2FA",
  card: "#FFFFFF",
  card2: "#F8F9FF",
  text1: "#1A1535",
  text2: "#7A7A9A",
  text3: "#A0A0BC",
  border: "#EAEAF2",
  divider: "#EAEAF2",
  purple: "#5334FE",
  green: "#27AE60",
  iconBg: "#F0F2FA",
  inputBg: "#F5F5F8",
  backCircle: "#FFFFFF",
};

const DARK: HRTheme = {
  isDark: true,
  bg: "#0A0F2E",
  card: "#12173A",
  card2: "#0E1330",
  text1: "#FFFFFF",
  text2: "rgba(255,255,255,0.55)",
  text3: "rgba(255,255,255,0.35)",
  border: "rgba(255,255,255,0.10)",
  divider: "rgba(255,255,255,0.07)",
  purple: "#5334FE",
  green: "#27AE60",
  iconBg: "rgba(255,255,255,0.07)",
  inputBg: "rgba(255,255,255,0.06)",
  backCircle: "rgba(255,255,255,0.10)",
};

export function useHireReelTheme(): HRTheme {
  const { effectiveScheme } = useTheme();
  return effectiveScheme === "dark" ? DARK : LIGHT;
}
