
import {
    createContext,
    useContext,
    useState,
    useEffect,
    type ReactNode,
} from "react";
import {
    translations,
    type Language,
    type TranslationKey,
} from "../context/translations"

// Text direction
export type Direction = "ltr" | "rtl";

// Language context
type LanguageContextType = {
    language: Language;
    setLanguage: (language: Language) => void;
    t: (key: keyof typeof translations.en) => string;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

// Direction context
type DirectionContextType = {
    direction: Direction;
    setDirection: (direction: Direction) => void;
};

const DirectionContext = createContext<DirectionContextType | null>(null);

// Provider shared by the whole application
export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguage] = useState<Language>(() => {
        const saved = localStorage.getItem("skyjo-language");

        if (saved === "en" || saved === "fr" || saved === "ar") {
            return saved;
        }

        return "en";
    });

    const [direction, setDirection] = useState<Direction>(() => {
        const saved = localStorage.getItem("skyjo-direction");

        if (saved === "ltr" || saved === "rtl") {
            return saved;
        }

        return "ltr";
    });

    // Save language and update the HTML language attribute
    useEffect(() => {
        localStorage.setItem("skyjo-language", language);
        document.documentElement.lang = language;
    }, [language]);

    // Save direction independently
    useEffect(() => {
        localStorage.setItem("skyjo-direction", direction);
    }, [direction]);

    // Translation function
    function t(key: keyof typeof translations.en) {
        return translations[language][key];
    }

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            <DirectionContext.Provider value={{ direction, setDirection }}>
                {children}
            </DirectionContext.Provider>
        </LanguageContext.Provider>
    );
}

// Custom hook to access the language anywhere
export function useLanguage() {
    const context = useContext(LanguageContext);

    if (!context) {
        throw new Error("useLanguage must be used inside LanguageProvider");
    }

    return context;
}

// Custom hook to access direction anywhere
export function useDirection() {
    const context = useContext(DirectionContext);

    if (!context) {
        throw new Error("useDirection must be used inside LanguageProvider");
    }

    return context;
}
