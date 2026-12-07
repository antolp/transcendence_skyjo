import { useDirection, useLanguage, type Direction, type Language } from "../../server";
import {
  TRANSLATIONS,
  type TranslationKey,
  type TranslationValues,
} from "../i18n/translations";
import { formatMessage } from "../lib/formatMessage";

export type Translate = (key: TranslationKey, values?: TranslationValues) => string;

type Translation = {
  t: Translate;
  language: Language;
  direction: Direction;
};

// The language is chosen in the old front's provider; only the sentences are ours.
export function useTranslation(): Translation {
  const { language } = useLanguage();
  const { direction } = useDirection();

  function t(key: TranslationKey, values: TranslationValues = {}): string {
    return formatMessage(TRANSLATIONS[language][key], values);
  }

  return { t, language, direction };
}
