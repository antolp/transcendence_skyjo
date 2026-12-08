import { createContext, useContext, useState, type ReactNode } from "react";

type Theme = "green" | "ocean" | "autumn";
const STORAGE_KEY = "skyjo-theme";

const ThemeContext = createContext<{
  theme: Theme;
  setTheme: (theme: Theme) => void;
} | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, updateTheme] = useState<Theme>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored === "ocean" || stored === "autumn" || stored === "green") {
        return stored;
      }

      return "green";
    } catch {
      return "green";
    }
  });

  function setTheme(next: Theme) {
    updateTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The choice still works for this visit.
    }
  }

  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}