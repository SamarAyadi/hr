import colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";

/**
 * Returns the design tokens for the current effective color scheme.
 * Reads from ThemeContext so the user's Light / Dark / System choice is honoured.
 */
export function useColors() {
  const { effectiveScheme } = useTheme();
  const palette = effectiveScheme === "dark" ? colors.dark : colors.light;
  return { ...palette, radius: colors.radius, isDark: effectiveScheme === "dark" };
}
