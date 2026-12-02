import "../about.css";
import { useLanguage, useDirection, } from "../../context/LanguageContext";
import { LanguageSelector } from "../components/LanguageSelector";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

export function Home() {
    const { t } = useLanguage();
    const { direction } = useDirection();

    return (
        <div className="about-page">

            {/* Navigation */}
            <Header />
            <main dir={direction}>

                {/* Hero */}
                <section className="about-hero">
                    <div className="hero-content">
                        <span className="about-tag">
                            🌷 THE GAME WE LOVE
                        </span>

                        <h1>
                            What's <span>Skyjo?</span>
                        </h1>

                        <p>
                            A little strategy, a little luck,
                            and a whole lot of fun!
                            Discover the colorful card game
                            where the lowest score wins.
                        </p>

                        <a href="#how-to-play" className="about-button">
                            Discover how to play ↓
                        </a>
                    </div>

                    <div className="hero-card">
                        <div className="hero-flower">✿</div>

                        <div className="mini-cards">
                            <div className="mini-card pink">-2</div>
                            <div className="mini-card yellow">5</div>
                            <div className="mini-card blue">0</div>
                            <div className="mini-card green">3</div>
                        </div>

                        <h2>Play. Think. Win!</h2>
                        <p>The fun is in the cards!</p>
                    </div>
                </section>

                {/* About */}
                <section className="about-section">
                    <div className="about-heading">
                        <span className="about-tag">
                            ☀️ A GAME FOR EVERYONE
                        </span>

                        <h2>The story behind <span>Skyjo</span></h2>
                        <p>Simple to learn, exciting to master.</p>
                    </div>

                    <div className="about-info-card">
                        <div className="about-icon">🃏</div>

                        <div>
                            <h3>A game of strategy and luck</h3>

                            <p>
                                Skyjo is a fun and accessible card game
                                where players try to collect cards with
                                the lowest possible values.

                                Reveal cards, exchange them, and make
                                clever decisions to reduce your score.
                                But be careful: one unexpected move
                                can change everything!
                            </p>
                        </div>
                    </div>
                </section>

                {/* How to play */}
                <section className="how-section" id="how-to-play">
                    <div className="about-heading">
                        <span className="about-tag">
                            🎲 LET'S PLAY!
                        </span>

                        <h2>How to <span>play</span></h2>
                        <p>Three simple steps to get started.</p>
                    </div>

                    <div className="about-steps">

                        <article className="about-step-card">
                            <span className="step-number">01</span>
                            <div className="step-icon">🃏</div>
                            <h3>Reveal your cards</h3>
                            <p>
                                Start with a grid of cards.
                                Reveal cards and discover
                                their values.
                            </p>
                        </article>


                        <article className="about-step-card">
                            <span className="step-number">02</span>
                            <div className="step-icon">🔄</div>
                            <h3>Make your moves</h3>
                            <p>
                                Draw a card and decide whether
                                to exchange it with one in your
                                grid or discard it.
                            </p>
                        </article>

                        <article className="about-step-card">
                            <span className="step-number">03</span>
                            <div className="step-icon">🏆</div>
                            <h3>Get the lowest score</h3>
                            <p>
                                Keep your total as low as possible.
                                The player with the lowest score
                                wins!
                            </p>
                        </article>

                    </div>
                </section>

                {/* Features */}
                <section className="features-section">
                    <div className="about-heading">
                        <span className="about-tag">
                            ✨ WHY YOU'LL LOVE IT
                        </span>

                        <h2>Made for <span>good times</span></h2>
                    </div>

                    <div className="about-features">
                        <article className="about-feature">
                            <span>👥</span>
                            <h3>Multiplayer</h3>
                            <p>Play with friends and challenge other players.</p>
                        </article>

                        <article className="about-feature">
                            <span>🧠</span>
                            <h3>Strategy</h3>
                            <p>Think ahead and make every move count.</p>
                        </article>

                        <article className="about-feature">
                            <span>🍀</span>
                            <h3>A little luck</h3>
                            <p>Every card can change the game!</p>
                        </article>

                        <article className="about-feature">
                            <span>🎉</span>
                            <h3>Pure fun</h3>
                            <p>Easy to learn and fun to play together.</p>
                        </article>
                    </div>
                </section>

                {/* Call to action */}
                <section className="about-cta">
                    <span>🌸 🌼 🌸</span>
                    <h2>Ready to play?</h2>
                    <p>
                        Gather your friends, shuffle the cards
                        and let the fun begin!
                    </p>

                    <a href="/" className="about-button">
                        Let's Play! →
                    </a>
                </section>

            </main>
        <Footer />
        </div>
    );
}
