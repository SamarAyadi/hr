import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./translations/en";
import fr from "./translations/fr";
import ar from "./translations/ar";

export type AppLocale = "en" | "fr" | "ar";

export const LOCALE_LABELS: Record<AppLocale, { label: string; native: string }> = {
  en: { label: "English",  native: "English"  },
  fr: { label: "French",   native: "Français"  },
  ar: { label: "Arabic",   native: "العربية"   },
};

export const LOCALE_TO_LANG_KEY: Record<AppLocale, "english" | "french" | "arabic"> = {
  en: "english",
  fr: "french",
  ar: "arabic",
};

export const LANG_KEY_TO_LOCALE: Record<string, AppLocale> = {
  english: "en",
  french:  "fr",
  arabic:  "ar",
  en:      "en",
  fr:      "fr",
  ar:      "ar",
};

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      ar: { translation: ar },
    },
    lng: "en",
    fallbackLng: "en",
    interpolation: { escapeValue: false },
    compatibilityJSON: "v4",
  });

export default i18n;
