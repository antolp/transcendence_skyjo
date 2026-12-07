import type { SiteTextKey } from "../../server";

export type InfoPageName = "about" | "privacy" | "terms";

// One titled part of a page. Level 2 is a chapter, level 3 a part of the chapter above it.
export type InfoSection = {
  level: 2 | 3;
  title: SiteTextKey;
  body?: SiteTextKey;
};

export type InfoPageContent = {
  title: SiteTextKey;
  sections: readonly InfoSection[];
};

// What the written text is made of: paragraphs and bullet lists.
export type InfoBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: readonly string[] };

export type InfoSpan =
  | { kind: "text"; text: string }
  | { kind: "strong"; text: string }
  | { kind: "link"; href: string; text: string };
