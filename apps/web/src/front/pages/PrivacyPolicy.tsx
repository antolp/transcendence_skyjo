
import "./style.css";
import "../about.css";

import { useLanguage, useDirection } from "../../context/LanguageContext";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

export function PrivacyPolicy() {
    const { t } = useLanguage();
    const { direction } = useDirection();

    return (
        <div className="about-page">
            <Header />

            <main dir={direction}>
                <section className="about-hero">
                    <div className="hero-content privacy-policy">

                        <h1>{t("privacy")}</h1>
                        <p className="update-date">{t("update")}</p>

                        <h2>{t("pp1")}</h2>
                        <p>{t("pp1p")}</p>

                        <h2>{t("pp2")}</h2>

                        <h3>{t("pp21")}</h3>
                        <p>{t("pp21p")}</p>

                        <h3>{t("pp22")}</h3>
                        <p>{t("pp22p")}</p>

                        <h2>{t("pp3")}</h2>
                        <p>{t("pp3p")}</p>

                        <h2>{t("pp4")}</h2>
                        <p>{t("pp4p")}</p>

                        <h2>{t("pp5")}</h2>
                        <p>{t("pp5p")}</p>

                        <h2>{t("pp6")}</h2>
                        <p>{t("pp6p")}</p>

                        <h2>{t("pp7")}</h2>
                        <p>{t("pp7p")}</p>

                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

