import type { InfoPageContent, InfoPageName } from "./info.types";

export const HOME_PATH = "/";
export const ABOUT_PATH = "/About";
export const PRIVACY_PATH = "/PrivacyPolicy";
export const TERMS_PATH = "/TermsOfUse";

export const INFO_PATHS: Readonly<Record<InfoPageName, string>> = {
  about: ABOUT_PATH,
  privacy: PRIVACY_PATH,
  terms: TERMS_PATH,
};

// The pages only say where each text goes: the words themselves stay in the site's
// translations, untouched.
export const INFO_PAGES: Readonly<Record<InfoPageName, InfoPageContent>> = {
  about: {
    title: "about",
    sections: [
      { level: 2, title: "a1", body: "a1p" },
      { level: 2, title: "a2", body: "a2p" },
      { level: 2, title: "a3", body: "a3p" },
      { level: 3, title: "a31", body: "a31p" },
      { level: 3, title: "a32", body: "a32p" },
      { level: 3, title: "a33", body: "a33p" },
      { level: 3, title: "a34", body: "a34p" },
      { level: 3, title: "a35", body: "a35p" },
      { level: 3, title: "a36", body: "a36p" },
      { level: 3, title: "a37", body: "a37p" },
      { level: 2, title: "a4", body: "a4p" },
    ],
  },
  privacy: {
    title: "privacy",
    sections: [
      { level: 2, title: "pp1", body: "pp1p" },
      { level: 2, title: "pp2", body: "pp2p" },
      { level: 2, title: "pp3", body: "pp3p" },
      { level: 2, title: "pp4", body: "pp4p" },
      { level: 2, title: "pp5", body: "pp5p" },
    ],
  },
  terms: {
    title: "terms",
    sections: [
      { level: 2, title: "ts1", body: "ts1p" },
      { level: 2, title: "ts2", body: "ts2p" },
      { level: 2, title: "ts3", body: "ts3p" },
    ],
  },
};
