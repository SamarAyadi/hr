import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useColorScheme } from "react-native";

export type AppMode = "light" | "dark" | "system";
const APP_MODE_KEY = "@hirereel_app_mode";

interface ThemeCtx {
  mode: AppMode;
  effectiveScheme: "light" | "dark";
  setMode: (m: AppMode) => void;
  loaded: boolean;
}

const ThemeContext = createContext<ThemeCtx>({
  mode: "system",
  effectiveScheme: "light",
  setMode: () => {},
  loaded: false,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme() ?? "light";
  const [mode, setModeState] = useState<AppMode>("system");
  const [loaded, setLoaded] = useState(false);

  // Load persisted mode once on mount
  useEffect(() => {
    AsyncStorage.getItem(APP_MODE_KEY)
      .then((val) => {
        if (val === "light" || val === "dark" || val === "system") {
          setModeState(val);
        }
      })
      .finally(() => setLoaded(true));
  }, []);

  const setMode = useCallback((m: AppMode) => {
    setModeState(m);
    AsyncStorage.setItem(APP_MODE_KEY, m).catch(() => {});
  }, []);

  const effectiveScheme: "light" | "dark" =
    mode === "system" ? systemScheme : mode;

  return (
    <ThemeContext.Provider value={{ mode, effectiveScheme, setMode, loaded }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
