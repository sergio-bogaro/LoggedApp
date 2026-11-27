import i18n from "i18next";
import { initReactI18next } from "react-i18next";

/*
 * Test i18n: no HTTP backend and no language detection. Keys are returned
 * as-is, so assertions can target stable keys instead of copy that may change.
 */
const EMPTY_NAMESPACES = {
  common: {},
  themes: {},
  welcome: {},
  media: {},
  auth: {},
  onboarding: {},
  import: {},
  suwayomi: {},
  librarySync: {},
};

void i18n.use(initReactI18next).init({
  lng: "en",
  fallbackLng: "en",
  initAsync: false,
  supportedLngs: ["en", "pt-BR"],
  ns: Object.keys(EMPTY_NAMESPACES),
  defaultNS: "common",
  resources: {
    en: EMPTY_NAMESPACES,
    "pt-BR": EMPTY_NAMESPACES,
  },
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
