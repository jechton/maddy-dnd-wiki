// Strip markdown marks that are noise in a one-line preview.
export function plain(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // images
    .replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2") // [[Page|label]] -> label
    .replace(/\[\[([^\]]*)\]\]/g, "$1") // [[Page]] -> Page
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // [text](url) -> text
    .replace(/[*#`>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// A short piece of the page around the first match, split so the caller can wrap
// `match` in <mark>. With no match in the body (the title matched), it's the page's start.
// shortcut: case folding with toLowerCase() can change a string's length for a few
// letters (like "İ"), which would shift the highlight by a character.
export function snippet(body: string, query: string, radius = 60) {
  const text = plain(body);
  const at = text.toLowerCase().indexOf(query.toLowerCase());

  if (at === -1) {
    const end = radius * 2;
    return { before: "", match: "", after: text.slice(0, end) + (text.length > end ? "…" : "") };
  }

  const start = Math.max(0, at - radius);
  const end = Math.min(text.length, at + query.length + radius);
  return {
    before: (start > 0 ? "…" : "") + text.slice(start, at),
    match: text.slice(at, at + query.length),
    after: text.slice(at + query.length, end) + (end < text.length ? "…" : ""),
  };
}
