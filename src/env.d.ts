declare namespace App {
  interface Locals {
    email: string; // normalized, from the signed Access token
    name: string; // the name they picked; "" until they do
  }
}

// markdown-it-footnote ships no types, and @types/markdown-it-footnote clashes with markdown-it 15's own
declare module "markdown-it-footnote" {
  const footnote: (md: import("markdown-it").MarkdownIt) => void;
  export default footnote;
}
