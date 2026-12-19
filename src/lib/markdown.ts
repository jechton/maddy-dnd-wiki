import MarkdownIt from "markdown-it";
import footnote from "markdown-it-footnote";

import { callouts } from "@/lib/callout";
import { isSafeImage, parseInfobox } from "@/lib/infobox";
import { slugify } from "@/lib/slug";

type Env = { slugs: Set<string> };

// html: false escapes raw HTML, so user text can't inject scripts
const md = new MarkdownIt({ html: false, linkify: true, breaks: true });

md.use(callouts).use(footnote);

md.inline.ruler.before("link", "wikilink", (state, silent) => {
  // Does the text start with "[["? If not, this rule isn't for it
  if (!state.src.startsWith("[[", state.pos)) return false;

  // Find the "]]" that closes it. No closing means it's not a wiki link
  const end = state.src.indexOf("]]", state.pos);
  if (end === -1) return false;

  const inner = state.src.slice(state.pos + 2, end);
  const [target, label = target] = inner.split("|"); // "Soil|the dirt" -> target "Soil", label "the dirt"
  const slug = slugify(target);
  if (!slug) return false;

  if (!silent) {
    const { slugs } = state.env as Env;
    const exists = slugs.has(slug);
    const open = state.push("link_open", "a", 1);
    open.attrs = [
      ["href", exists ? "/" + slug : "/new?title=" + encodeURIComponent(target.trim())],
      ["class", exists ? "" : "new"],
    ];
    state.push("text", "", 0).content = label.trim() || target.trim();
    state.push("link_close", "a", -1);
  }

  state.pos = end + 2; // move past the "]]"
  return true;
});

const renderImage = md.renderer.rules.image!;

md.renderer.rules.image = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const last = token.children?.at(-1); // the last piece of the alt text
  const match = last?.content.match(/\|(\d+)$/); // "|300" at the end

  if (last && match) {
    token.attrSet("width", match[1]);
    last.content = last.content.slice(0, match.index!);
  }

  return renderImage(tokens, idx, options, env, self);
};

const renderFence = md.renderer.rules.fence!;

// A ```infobox block becomes a facts table. Everything user-written goes through
// escapeHtml or renderInline (which escapes), so html: false still protects the page.
md.renderer.rules.fence = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  if (token.info.trim() !== "infobox") return renderFence(tokens, idx, options, env, self);

  const box = parseInfobox(token.content);
  const esc = md.utils.escapeHtml;

  const title = box.title ? `<caption>${esc(box.title)}</caption>` : "";
  const picture =
    box.image && isSafeImage(box.image)
      ? `<tr><td colspan="2"><img src="${esc(box.image)}" alt="${esc(box.title)}">` +
        (box.caption ? `<p>${md.renderInline(box.caption, env)}</p>` : "") +
        `</td></tr>`
      : "";
  const rows = box.rows
    .map(
      ([key, value]) =>
        `<tr><th scope="row">${esc(key)}</th><td>${md.renderInline(value, env)}</td></tr>`,
    )
    .join("");

  if (!title && !picture && !rows) return "";
  return `<table class="infobox">${title}<tbody>${picture}${rows}</tbody></table>\n`;
};

export const renderMarkdown = (src: string, slugs: Set<string>) =>
  md.render(src, { slugs } satisfies Env);
