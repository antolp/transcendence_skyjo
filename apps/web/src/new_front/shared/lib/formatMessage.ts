import type { TranslationValues } from "../i18n/translations";

// Replaces every {name} placeholder of a translated sentence with its value.
export function formatMessage(template: string, values: TranslationValues): string {
  return Object.entries(values).reduce(
    (message, [name, value]) => message.replaceAll(`{${name}}`, String(value)),
    template,
  );
}
