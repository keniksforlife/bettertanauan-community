export type LanguageType = "en" | "fil";

export interface LanguageInfo {
  code: LanguageType;
  name: string;
  nativeName: string;
}

export const LANGUAGES: Record<LanguageType, LanguageInfo> = {
  en: { code: "en", name: "English", nativeName: "English" },
  fil: { code: "fil", name: "Filipino", nativeName: "Filipino" },
};

export const DEFAULT_LANGUAGE: LanguageType = "en";
