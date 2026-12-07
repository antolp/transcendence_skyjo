import type { Direction, Language } from "../../server";
import type { SelectOption } from "../../shared/components/SelectField";

// Each name is written in its own language so its speakers can find it.
export const LANGUAGE_OPTIONS: readonly SelectOption<Language>[] = [
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "ar", label: "العربية" },
];

export const LANGUAGE_DIRECTIONS: Readonly<Record<Language, Direction>> = {
  en: "ltr",
  fr: "ltr",
  ar: "rtl",
};
