import type { Translate } from "../hooks/useTranslation";
import type { CardFace } from "../shared.types";

export function cardLabel(face: CardFace, t: Translate): string {
  switch (face.kind) {
    case "revealed":
      return t("cardValue", { value: face.value });
    case "hidden":
      return t("cardHidden");
    case "removed":
      return t("cardRemoved");
    case "back":
      return t("cardBack");
    case "empty":
      return t("discardEmpty");
  }
}
