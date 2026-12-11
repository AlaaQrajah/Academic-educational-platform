import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import ar from "./ar.json";
import en from "./en.json";

export function applyDocumentDirection(lang: string) {
  const normalized = lang.startsWith("en") ? "en" : "ar";
  document.documentElement.lang = normalized;
  document.documentElement.dir = normalized === "ar" ? "rtl" : "ltr";
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ar: { translation: ar },
      en: { translation: en },
    },
    fallbackLng: "ar",
    supportedLngs: ["ar", "en"],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ["localStorage", "htmlTag"],
      caches: ["localStorage"],
    },
  });

applyDocumentDirection(i18n.language || "ar");
i18n.on("languageChanged", applyDocumentDirection);

export default i18n;
