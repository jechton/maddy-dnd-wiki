import MarkdownIt from "markdown-it";

// html: false escapes raw HTML, so user text can't inject scripts
const md = new MarkdownIt({ html: false, linkify: true, breaks: true });

export const renderMarkdown = (src: string) => md.render(src);
