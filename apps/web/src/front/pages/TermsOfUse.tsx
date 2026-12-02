import "../about.css";
import { useLanguage, useDirection } from "../../context/LanguageContext";
import { LanguageSelector } from "../components/LanguageSelector";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

export function TermsOfUse() {
    const { t } = useLanguage();
    const { direction } = useDirection();

    return (
        <div className="about-page">
            <Header />

            <main dir={direction}>
                <section className="about-hero">
                    <div className="hero-content privacy-policy">

                        <h1>{t("terms")}</h1>
                        <p className="update-date">{t("update")}</p>

                        <h2>{t("ts1")}</h2>
                        <p>{t("ts1p")}</p>

                        <h2>{t("ts2")}</h2>
                        <p>{t("ts2p")}</p>

                        <h2>{t("ts3")}</h2>
                        <p>{t("ts3p")}</p>

                        <h2>{t("ts4")}</h2>
                        <p>{t("ts4p")}</p>

                        <h2>{t("ts5")}</h2>
                        <p>{t("ts5p")}</p>

                        <h2>{t("ts6")}</h2>
                        <p>{t("ts6p")}</p>

                        <h2>{t("ts7")}</h2>
                        <p>{t("ts7p")}</p>

                        <h2>{t("ts8")}</h2>
                        <p>{t("ts8p")}</p>

                        <h2>{t("ts9")}</h2>
                        <p>{t("ts9p")}</p>

                        <h2>{t("ts10")}</h2>
                        <p>{t("ts10p")}</p>

                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
