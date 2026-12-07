import { Link } from "react-router-dom";
import titleImage from "../../../assets/ui/title.svg";
import { useDirection, useLanguage } from "../../../server";
import { Icon } from "../../../shared/components/Icon";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { Stage } from "../../../shared/components/Stage";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { HOME_PATH, INFO_PAGES } from "../info.constants";
import type { InfoPageName } from "../info.types";
import { InfoText } from "./InfoText";
import "../../../shared/styles/buttons.css";
import "../info.css";

type InfoPageProps = {
  page: InfoPageName;
};

// A page to read (about the game, privacy, terms): the logo, the title, and the text on a
// sheet of paper laid on the grass. No bar, no footer: the only way out is back to the game.
export function InfoPage({ page }: InfoPageProps) {
  const { t } = useTranslation();
  const { t: siteText } = useLanguage();
  const { direction } = useDirection();
  const content = INFO_PAGES[page];
  // A language may leave a section out: it is skipped rather than shown empty.
  const sections = content.sections.filter(section => siteText(section.title));

  return (
    <Stage direction={direction}>
      <div className="nf-info">
        <Link className="nf-info__brand" to={HOME_PATH}>
          <img src={titleImage} alt={t("brandAlt")} />
        </Link>

        <header className="nf-info__header">
          <OutlinedText as="h1" size="xl">{siteText(content.title)}</OutlinedText>
          <OutlinedText as="p" size="sm">{siteText("update")}</OutlinedText>
        </header>

        <article className="nf-info__paper">
          {sections.map(section => {
            const Title = section.level === 2 ? "h2" : "h3";
            return (
              <section key={section.title} className={`nf-info__section nf-info__section--${section.level}`}>
                <Title className="nf-info__title">{siteText(section.title)}</Title>
                {section.body && <InfoText text={siteText(section.body)} />}
              </section>
            );
          })}
        </article>

        <Link className="nf-wood nf-wood--md nf-info__back" to={HOME_PATH}>
          <Icon name="back" />
          {t("back")}
        </Link>
      </div>
    </Stage>
  );
}
