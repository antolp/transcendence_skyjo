import "./style.css";
import "../about.css";

import { useLanguage, useDirection } from "../../context/LanguageContext";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

export function About() {
    const { t } = useLanguage();
    const { direction } = useDirection();

    return (
        <div className="about-page">
            <Header />

            <main dir={direction}>
                <section className="about-hero">
                    <div className="hero-content privacy-policy">

                        <h1>{t("about")}</h1>
                        <p className="update-date">{t("update")}</p>

                        <h2>{t("a1")}</h2>
                        <p>{t("a1p")}</p>

                        <h2>{t("a2")}</h2>
                        <p>{t("a2p")}</p>

                        <h2>{t("a3")}</h2>
                        <p>{t("a3p")}</p>

                        <h3>{t("a31")}</h3>
                        <p>{t("a31p")}</p>

                        <h3>{t("a32")}</h3>
                        <p>{t("a32p")}</p>

                        <h3>{t("a33")}</h3>
                        <p>{t("a33p")}</p>

                        <h3>{t("a34")}</h3>
                        <p>{t("a34p")}</p>

                        <h3>{t("a35")}</h3>
                        <p>{t("a35p")}</p>

                        <h3>{t("a36")}</h3>
                        <p>{t("a36p")}</p>

                        <h3>{t("a37")}</h3>
                        <p>{t("a37")}</p>

                        <h3>{t("a4")}</h3>
                        <p>{t("a4p")}</p>


                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

