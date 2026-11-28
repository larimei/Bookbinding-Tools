import { useEffect, useState, type ReactNode } from "react";
import {
  dictionaries,
  getInitialLanguage,
  LanguageContext,
  languageKey,
} from "./language";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(getInitialLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = dictionaries[language].app.title;
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // Language switching still works when browser storage is unavailable.
    }
  }, [language]);
  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}
