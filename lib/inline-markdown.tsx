import type { ReactNode } from "react";

const LINK_PATTERN = /\[([^\]]+)\]\(([^)]+)\)/g;

/** Renders text with [label](href) links. Everything else stays plain text. */
export function renderInlineMarkdown(value: string): ReactNode {
  const parts: ReactNode[] = [];
  let cursor = 0;

  for (const match of value.matchAll(LINK_PATTERN)) {
    const index = match.index ?? 0;

    if (index > cursor) parts.push(value.slice(cursor, index));
    parts.push(
      <a key={`${match[2]}-${index}`} href={match[2]}>
        {match[1]}
      </a>,
    );
    cursor = index + match[0].length;
  }

  if (cursor < value.length) parts.push(value.slice(cursor));
  return parts.length === 1 ? parts[0] : parts;
}
