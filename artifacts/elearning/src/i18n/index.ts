import { createContext, useContext } from "react";
import es, { type Translations } from "./es";

type Locale = "es";

const locales: Record<Locale, Translations> = { es };

const I18nContext = createContext<{ t: Translations; locale: Locale }>({
  t: es,
  locale: "es",
});

export function useT() {
  return useContext(I18nContext).t;
}

export function useLocale() {
  return useContext(I18nContext).locale;
}

export { I18nContext, locales };
export type { Locale, Translations };
