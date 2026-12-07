import type { CSSProperties } from "react";

type CssVarStyle = CSSProperties & Record<`--${string}`, string | number>;

// Builds an inline style made only of CSS variables: { scale: 0.5 } gives { "--scale": 0.5 }.
// Values computed at run time reach the style sheets this way.
export function cssVars(values: Readonly<Record<string, string | number>>): CssVarStyle {
  const style: CssVarStyle = {};
  Object.entries(values).forEach(([name, value]) => {
    style[`--${name}`] = value;
  });
  return style;
}
