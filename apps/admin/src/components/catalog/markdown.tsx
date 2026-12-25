import { Fragment, type ReactNode } from 'react';

/*
 * A deliberately small markdown subset for blog posts: "# " and "## " headings, "- " lists,
 * **bold** and *italic*. Everything is rendered as React elements, never as raw HTML.
 */

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Splits the editor text into the paragraphs the blog stores. */
export function toParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

export function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function Markdown({ text }: { text: string }) {
  const blocks = toParagraphs(text);
  return (
    <div className="grid gap-3 text-body-sm text-body">
      {blocks.map((block, i) => {
        const lines = block.split('\n').map((line) => line.trim());
        if (lines.every((line) => line.startsWith('- '))) {
          return (
            <ul key={i} className="grid list-disc gap-1 pl-5">
              {lines.map((line, j) => (
                <li key={j}>{inline(line.slice(2))}</li>
              ))}
            </ul>
          );
        }
        if (block.startsWith('## ')) return <h3 key={i} className="text-title-sm text-ink">{inline(block.slice(3))}</h3>;
        if (block.startsWith('# ')) return <h2 key={i} className="text-title-md text-ink">{inline(block.slice(2))}</h2>;
        return <p key={i}>{inline(lines.join(' '))}</p>;
      })}
    </div>
  );
}
