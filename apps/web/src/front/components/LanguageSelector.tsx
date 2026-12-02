
import { useLanguage, useDirection } from "../../context/LanguageContext";

export function LanguageSelector() {
    const { language, setLanguage, t } = useLanguage();
    const { setDirection } = useDirection();

    function handleLanguageChange(event: React.ChangeEvent<HTMLSelectElement>) {
        const newLanguage = event.target.value as "en" | "fr" | "ar";

        setLanguage(newLanguage);
        setDirection(newLanguage === "ar" ? "rtl" : "ltr");
    }

    return (
        <label className="flex items-center gap-2">
            {language === "ar" ? (
                <>
                    <select
                        dir="ltr"
                        value={language}
                        onChange={handleLanguageChange}
                    >
                        <option value="en">English</option>
                        <option value="fr">Français</option>
                        <option value="ar">العربية</option>
                    </select>

                    <span dir="rtl">{t("lang")}</span>
                </>
            ) : (
                <>
                    <span>{t("lang")}</span>

                    <select
                        dir="ltr"
                        value={language}
                        onChange={handleLanguageChange}
                    >
                        <option value="en">English</option>
                        <option value="fr">Français</option>
                        <option value="ar">العربية</option>
                    </select>
                </>
            )}
        </label>
    );
}

