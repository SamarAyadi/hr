import { router } from "expo-router";
import { useCallback } from "react";

/**
 * Returns a stable back-navigation callback that:
 * 1. Goes back normally when there is a previous screen in the stack.
 * 2. Falls back to `fallbackPath` with router.replace() when the stack
 *    has no history (e.g. the screen was reached via Redirect).
 */
export function useSmartBack(fallbackPath: string) {
  return useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(fallbackPath as any);
    }
  }, [fallbackPath]);
}
