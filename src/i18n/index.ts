import { en, type Dictionary } from "./locales/en";

export type Locale = "en";

const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
};

export function getDictionary(locale: Locale = "en"): Dictionary {
  return DICTIONARIES[locale] ?? en;
}

export const dict = en;
