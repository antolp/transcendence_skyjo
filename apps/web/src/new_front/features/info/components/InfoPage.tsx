import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import titleImage from "../../../assets/ui/title.svg";
import { useLanguage } from "../../../server";
import { Icon } from "../../../shared/components/Icon";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { Stage } from "../../../shared/components/Stage";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { HOME_PATH, INFO_PAGES } from "../info.constants";
import type { InfoPageName } from "../info.types";
import { InfoText } from "./InfoText";
import "../../../shared/styles/buttons.css";
import "../info.css";

type InfoLayoutProps = {
  title: string;
  subtitle: string;
  backLabel?: string;
  children?: ReactNode;
};

function InfoLayout({ title, subtitle, backLabel, children }: InfoLayoutProps) {
  const { t, direction } = useTranslation();

  return (
    <Stage direction={direction}>
      <div className={children ? "nf-info" : "nf-info nf-info--empty"}>
        <Link className="nf-info__brand" to={HOME_PATH}>
          <img src={titleImage} alt={t("brandAlt")} />
        </Link>

        <header className="nf-info__header">
          <OutlinedText as="h1" size="xl">{title}</OutlinedText>
          <OutlinedText as="p" size={children ? "sm" : "xl"}>
            {subtitle}
          </OutlinedText>
        </header>

        {children && <article className="nf-info__paper">{children}</article>}

        <Link className="nf-wood nf-wood--md nf-info__back" to={HOME_PATH}>
          <Icon name="back" />
          {backLabel ?? t("back")}
        </Link>
      </div>
    </Stage>
  );
}

export function InfoPage({ page }: { page: InfoPageName }) {
  const { t } = useLanguage();
  const content = INFO_PAGES[page];
  const sections = content.sections.filter(section => t(section.title));

  return (
    <InfoLayout title={t(content.title)} subtitle={t(page === "about" ? "update" : "legalUpdate")}>
      {sections.map(section => {
        const Title = section.level === 2 ? "h2" : "h3";

        return (
          <section key={section.title} className={`nf-info__section nf-info__section--${section.level}`}>
            <Title className="nf-info__title">{t(section.title)}</Title>
            {section.body && <InfoText text={t(section.body)} />}
          </section>
        );
      })}
    </InfoLayout>
  );
}

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <InfoLayout
      title={t("notFoundTitle")}
      subtitle="404"
      backLabel={t("backHome")}
    />
  );
}