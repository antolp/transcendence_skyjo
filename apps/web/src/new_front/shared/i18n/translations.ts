import type { Language } from "../../server";
import { AR } from "./ar";
import { EN } from "./en";
import { FR } from "./fr";

// English is the reference: the other languages must provide exactly the same keys.
export type TranslationKey = keyof typeof EN;
export type TranslationValues = Readonly<Record<string, string | number>>;

export const TRANSLATIONS: Record<Language, Record<TranslationKey, string>> = {
  en: EN,
  fr: FR,
  ar: AR,
};
