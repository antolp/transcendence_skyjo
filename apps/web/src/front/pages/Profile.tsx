import "./style.css";
import "../about.css";

import { useLanguage, useDirection } from "../../context/LanguageContext";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

export function Profile() {
    const { t } = useLanguage();
    const { direction } = useDirection();

    return (
        <div>
            <Header />
            <main className="about-page" dir={direction}>
                <section className="about-hero">
                    <div className="hero-content privacy-policy">

                        <h1>{t("profile")}</h1>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}