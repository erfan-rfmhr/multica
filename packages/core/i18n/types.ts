export type SupportedLocale =
  | "en"
  | "zh-Hans"
  | "zh-Hant"
  | "ko"
  | "ja"
  | "fr"
  | "es"
  | "ru"
  | "pt-BR"
  | "fa";

export const SUPPORTED_LOCALES: SupportedLocale[] = [
  "en",
  "zh-Hans",
  "zh-Hant",
  "ko",
  "ja",
  "fr",
  "es",
  "ru",
  "pt-BR",
  "fa",
];
export const DEFAULT_LOCALE: SupportedLocale = "en";

export type LocaleResources = Record<string, Record<string, unknown>>;

export interface LocaleAdapter {
  getUserChoice(): string | null;
  getSystemPreferences(): string[];
  persist(locale: SupportedLocale): void;
}

/** Text direction for the shared web and desktop interface. */
export function localeDirection(locale: SupportedLocale): "ltr" | "rtl" {
  return locale === "fa" ? "rtl" : "ltr";
}
