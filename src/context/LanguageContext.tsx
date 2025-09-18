import * as React from "react";

type Language = "ar" | "en";

type LanguageContextValue = {
  language: Language;
  toggleLanguage: () => void;
  direction: "rtl" | "ltr";
};

const LanguageContext = React.createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language] = React.useState<Language>("ar");

  React.useEffect(() => {
    document.documentElement.dir = "rtl";
  }, []);

  const toggleLanguage = React.useCallback(() => {
    // Disabled: app is Arabic-only
  }, []);

  const value: LanguageContextValue = React.useMemo(
    () => ({ language, toggleLanguage, direction: language === "ar" ? "rtl" : "ltr" }),
    [language, toggleLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const ctx = React.useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
};


