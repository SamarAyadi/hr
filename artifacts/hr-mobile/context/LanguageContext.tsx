import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { I18nManager } from "react-native";
import i18n, { AppLocale, LANG_KEY_TO_LOCALE } from "@/i18n";

export const LANGUAGE_STORAGE_KEY = "@hirereel_language";

interface LanguageContextValue {
  locale: AppLocale;
  isRTL: boolean;
  changeLanguage: (locale: AppLocale) => Promise<void>;
  isReady: boolean;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  isRTL: false,
  changeLanguage: async () => {},
  isReady: false,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<AppLocale>("en");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (stored) {
          const mapped = LANG_KEY_TO_LOCALE[stored] ?? "en";
          await applyLocale(mapped, false);
          setLocale(mapped);
        }
      } catch {
        // use default "en"
      } finally {
        setIsReady(true);
      }
    };
    load();
  }, []);

  const applyLocale = async (loc: AppLocale, persist: boolean) => {
    await i18n.changeLanguage(loc);
    const rtl = loc === "ar";
    if (I18nManager.isRTL !== rtl) {
      I18nManager.allowRTL(rtl);
      I18nManager.forceRTL(rtl);
    }
    if (persist) {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, loc);
    }
  };

  const changeLanguage = useCallback(async (loc: AppLocale) => {
    await applyLocale(loc, true);
    setLocale(loc);
  }, []);

  return (
    <LanguageContext.Provider value={{ locale, isRTL: locale === "ar", changeLanguage, isReady }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
