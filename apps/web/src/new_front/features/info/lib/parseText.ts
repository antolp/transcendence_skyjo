import type { InfoBlock, InfoSpan } from "../info.types";

const BULLET = "- ";
// **bold**, or a web address up to the next space.
const SPAN_PATTERN = /\*\*(.+?)\*\*|(https?:\/\/\S+)/g;

// The texts are written line by line: a line starting with "- " is a bullet, bullets that
// follow each other make one list, and any other line is a paragraph.
export function parseBlocks(text: string): InfoBlock[] {
  const blocks: InfoBlock[] = [];
  let items: string[] | null = null;

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (line.startsWith(BULLET)) {
      if (!items) {
        items = [];
        blocks.push({ kind: "list", items });
      }
      items.push(line.slice(BULLET.length));
      continue;
    }
    items = null;
    if (line) blocks.push({ kind: "paragraph", text: line });
  }
  return blocks;
}

// Cuts a line into plain text, **bold** text and web links.
export function parseSpans(text: string): InfoSpan[] {
  const spans: InfoSpan[] = [];
  let end = 0;

  for (const match of text.matchAll(SPAN_PATTERN)) {
    if (match.index > end) spans.push({ kind: "text", text: text.slice(end, match.index) });
    if (match[1] !== undefined) spans.push({ kind: "strong", text: match[1] });
    else spans.push({ kind: "link", href: match[0], text: match[0] });
    end = match.index + match[0].length;
  }
  if (end < text.length) spans.push({ kind: "text", text: text.slice(end) });
  return spans;
}
