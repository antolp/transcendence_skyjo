import "./style.css";
import "../about.css";

import { useLanguage, useDirection } from "../../context/LanguageContext";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { AccountProfile } from "../../account/AccountProfile"
import { useSession } from "../../account/useSession";
import { Avatar } from "../../account/Avatar";

export function Profile() {
    const { t } = useLanguage();
    const { direction } = useDirection();
    const browser = useSession();
    const { session } = browser;

    return (
        <div className="about-page">
        <Header />
        <main dir={direction}>
        <section className="about-hero">
        <div className="hero-content privacy-policy">

          <h1>{t("profile")}</h1>

          {session?.kind === "account" ? (
            //if account exists and registered
            
        <div className="mx-auto mt-8 w-full max-w-xl rounded-3xl border border-amber-200 bg-white p-6 shadow-lg">
            <div className="flex flex-col items-center gap-4">
                <Avatar id={session.profile.avatarId} size={160} className="rounded-full border-6 border-grey-500 shadow-lg"/>
                    <h2 className="text-2xl font-bold text-grey-800">   
                        {t("Username")} :
                        <br/>
                        {session.profile.username}
                    </h2>
                            <div className="mt-4 text-center">
    <p className="text-sm text-gray-500">
        {t("email")}
                                <br/>

        {session.email}
            </p>
            </div>
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-500">
                  XP
                <br />  
                {session.xp}
             </p>
             </div>
            <AccountProfile
                profile={session.profile}
                onChange={browser.changed}/>
            </div>
            
            </div>
            
        //if guest 
          ) : session?.kind === "guest" ? (
            <p className="mt-6 text-gray-600">
              {t("noprofile")}
            </p>
          ) : (
            <p className="mt-6 text-gray-600">
              Loading profile...
            </p>
          )}

        </div>
        </section>
    </main>
    <Footer />
    </div>
    );
}