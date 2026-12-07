import { parseBlocks, parseSpans } from "../lib/parseText";

type InfoTextProps = {
  text: string;
};

function Spans({ text }: InfoTextProps) {
  return parseSpans(text).map((span, index) => {
    if (span.kind === "strong") return <strong key={index}>{span.text}</strong>;
    if (span.kind === "link") {
      return (
        <a key={index} href={span.href} target="_blank" rel="noreferrer">
          <bdi>{span.text}</bdi>
        </a>
      );
    }
    return span.text;
  });
}

// The written text of a section, as paragraphs and bullet lists.
export function InfoText({ text }: InfoTextProps) {
  return parseBlocks(text).map((block, index) => {
    if (block.kind === "paragraph") {
      return <p key={index}><Spans text={block.text} /></p>;
    }
    return (
      <ul key={index}>
        {block.items.map((item, itemIndex) => (
          <li key={itemIndex}><Spans text={item} /></li>
        ))}
      </ul>
    );
  });
}
