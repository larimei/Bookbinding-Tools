import { createContext, useContext } from "react";
import type { ErrorCode, StudioIssue } from "../domain/studio-error";
import de from "./de.json";
import en from "./en.json";

type Messages = typeof de & { errors: Record<ErrorCode, string> };
export type Language = "de" | "en";
export const dictionaries = { de, en } satisfies Record<Language, Messages>;
export const languageKey = "bookbinder-studio-language";

export function getInitialLanguage(): Language {
  try {
    return localStorage.getItem(languageKey) === "en" ? "en" : "de";
  } catch {
    return "de";
  }
}

export function interpolate(
  template: string,
  values: Record<string, string | number>,
) {
  return template.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
    String(values[key] ?? placeholder),
  );
}

export const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
}>({ language: "de", setLanguage: () => {} });

export function useLanguage() {
  const { language, setLanguage } = useContext(LanguageContext);
  const t = dictionaries[language];
  const locale = language === "de" ? "de-DE" : "en-GB";
  function errorText({ code, values = {} }: StudioIssue) {
    const formatted = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [
        key,
        typeof value === "number"
          ? new Intl.NumberFormat(locale).format(value)
          : value,
      ]),
    );
    return interpolate(t.errors[code], formatted);
  }
  return { language, setLanguage, locale, t, errorText };
}
