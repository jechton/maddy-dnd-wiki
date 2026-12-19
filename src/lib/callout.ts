import {
  Bug,
  Check,
  ChevronDown,
  CircleCheck,
  CircleHelp,
  ClipboardList,
  Flame,
  Info,
  List,
  Pencil,
  Quote,
  TriangleAlert,
  X,
  Zap,
  type IconNode,
} from "lucide";
import type { MarkdownIt } from "markdown-it";

// Every type Obsidian has, with its Lucide icon and aliases. Plus GitHub's IMPORTANT and CAUTION.
// The first name is the one used for the CSS class (callout-note, callout-tip, ...).
const TYPES: { names: string[]; icon: IconNode }[] = [
  { names: ["note"], icon: Pencil },
  { names: ["abstract", "summary", "tldr"], icon: ClipboardList },
  { names: ["info"], icon: Info },
  { names: ["todo"], icon: CircleCheck },
  { names: ["tip", "hint"], icon: Flame },
  { names: ["important"], icon: Flame },
  { names: ["success", "check", "done"], icon: Check },
  { names: ["question", "help", "faq"], icon: CircleHelp },
  { names: ["warning", "attention"], icon: TriangleAlert },
  { names: ["caution"], icon: TriangleAlert },
  { names: ["failure", "fail", "missing"], icon: X },
  { names: ["danger", "error"], icon: Zap },
  { names: ["bug"], icon: Bug },
  { names: ["example"], icon: List },
  { names: ["quote", "cite"], icon: Quote },
];

// For the editor's menu and help: the main name of each type
export const calloutTypes = TYPES.map(({ names }) => names[0]);

// typed name -> the class name and icon for it
const BY_NAME = new Map(
  TYPES.flatMap(({ names, icon }) =>
    names.map((name) => [name, { type: names[0], icon }] as const),
  ),
);

const MARKER = new RegExp(`^\\[!(${[...BY_NAME.keys()].join("|")})\\]([+-]?)(.*)$`, "i");

// Lucide gives icons as data; this makes the <svg>. The input is our own constants,
// never user text, so it's safe to emit as raw HTML.
const svg = (node: IconNode, cls: string) =>
  `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" ` +
  `stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
  node
    .map(([tag, attrs]) => {
      const list = Object.entries(attrs).map(([k, v]) => `${k}="${v}"`);
      return `<${tag} ${list.join(" ")}/>`;
    })
    .join("") +
  `</svg>`;

// A blockquote whose first line is "[!TYPE]" becomes <div class="callout callout-type">.
// "[!TYPE]+" or "[!TYPE]-" makes it a <details> (Obsidian style): + starts open, - starts closed.
// The first line (or the text after the marker) becomes the title, next to the type's icon.
// html: false still holds, because the title goes through the inline parser, which escapes.
export function callouts(md: MarkdownIt) {
  md.core.ruler.push("callouts", (state) => {
    const { tokens, Token } = state;

    // a raw-HTML piece of the title, for the icon and wrapper
    const html = (content: string) => {
      const token = new Token("html_inline", "", 0);
      token.content = content;
      return token;
    };

    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== "blockquote_open") continue;

      const inline = tokens[i + 2];
      if (tokens[i + 1]?.type !== "paragraph_open" || inline?.type !== "inline") continue;

      const kids = inline.children ?? [];
      const match = kids[0]?.type === "text" && kids[0].content.match(MARKER);
      if (!match) continue;

      const typed = match[1].toLowerCase();
      const { type, icon } = BY_NAME.get(typed)!;
      const fold = match[2]; // "+" open, "-" closed, "" not foldable

      // The title is the rest of the marker line: every token up to the first line break, so
      // **bold**, links and [[wikilinks]] in it are already parsed. The body is what follows.
      const lineEnd = kids.findIndex((kid) => kid.type === "softbreak");
      const end = lineEnd === -1 ? kids.length : lineEnd;
      kids[0].content = match[3].trimStart();
      const titleKids = kids.slice(kids[0].content ? 0 : 1, end);
      if (!titleKids.length) {
        const name = new Token("text", "", 0);
        name.content = typed[0].toUpperCase() + typed.slice(1);
        titleKids.push(name);
      }
      const rest = kids.slice(end + 1);

      const titleOpen = new Token("paragraph_open", fold ? "summary" : "p", 1);
      titleOpen.attrSet("class", "callout-title");
      titleOpen.block = true;
      const titleText = new Token("inline", "", 0);
      titleText.content = match[3].trim();
      titleText.children = [
        html(svg(icon, "callout-icon") + `<span class="callout-title-text">`),
        ...titleKids,
        html(`</span>` + (fold ? svg(ChevronDown, "callout-chevron") : "")),
      ];
      const titleClose = new Token("paragraph_close", fold ? "summary" : "p", -1);
      titleClose.block = true;

      const replacement = [titleOpen, titleText, titleClose];
      if (rest.length) {
        const body = new Token("inline", "", 0);
        body.content = inline.content.slice(inline.content.indexOf("\n") + 1);
        body.children = rest;
        const open = new Token("paragraph_open", "p", 1);
        open.block = true;
        const close = new Token("paragraph_close", "p", -1);
        close.block = true;
        replacement.push(open, body, close);
      }
      tokens.splice(i + 1, 3, ...replacement);

      // turn the matching blockquote_close into the same tag (details when foldable)
      const tag = fold ? "details" : "div";
      tokens[i].tag = tag;
      if (fold === "+") tokens[i].attrSet("open", "");
      tokens[i].attrSet("class", `callout callout-${type}`);
      for (let j = i + 1; j < tokens.length; j++) {
        if (tokens[j].type === "blockquote_close" && tokens[j].level === tokens[i].level) {
          tokens[j].tag = tag;
          break;
        }
      }
    }
  });
}
