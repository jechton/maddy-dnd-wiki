// Run with: node --test src/lib/callout.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";

import MarkdownIt from "markdown-it";

import { callouts } from "./callout.ts";

const md = new MarkdownIt({ html: false, breaks: true }).use(callouts);

test("[!WARNING] becomes a titled callout with its body", () => {
  const out = md.render("> [!WARNING]\n> Don't **pet** the owlbear");
  assert.match(out, /<div class="callout callout-warning">/);
  assert.match(out, /<span class="callout-title-text">Warning<\/span>/);
  assert.match(out, /<p>Don't <strong>pet<\/strong> the owlbear<\/p>/);
  assert.match(out, /<\/div>/);
  assert.doesNotMatch(out, /blockquote/);
});

test("text after the marker is the title, and it is escaped", () => {
  const out = md.render("> [!tip] Use <b>rope</b>\n>\n> Second paragraph");
  assert.match(out, /callout-tip/);
  assert.match(out, /Use &lt;b&gt;rope&lt;\/b&gt;/);
  assert.match(out, /<p>Second paragraph<\/p>/);
});

test("[!QUESTION] is a callout type", () => {
  const out = md.render("> [!question] Who ruled here?\n> Nobody knows.");
  assert.match(out, /callout-question/);
  assert.match(out, /Who ruled here\?/);
});

test("[!TYPE]- is a closed <details>, [!TYPE]+ is an open one", () => {
  const closed = md.render("> [!tip]- Spoilers\n> The butler did it.");
  assert.match(closed, /<details class="callout callout-tip">/);
  assert.match(
    closed,
    /<summary class="callout-title">.*<span class="callout-title-text">Spoilers<\/span>.*callout-chevron/,
  );
  assert.match(closed, /<p>The butler did it\.<\/p>\n<\/details>/);

  const open = md.render("> [!tip]+\n> Body");
  assert.match(
    open,
    /<details class="callout callout-tip" open="">|<details open="" class="callout callout-tip">/,
  );
  assert.match(open, /<span class="callout-title-text">Tip<\/span>/);
});

test("plain blockquotes and unknown types are left alone", () => {
  assert.match(md.render("> just a quote"), /<blockquote>/);
  assert.match(md.render("> [!bogus]\n> x"), /<blockquote>/);
});

test("a callout nested in a list still closes the right div", () => {
  const out = md.render("- item\n\n  > [!NOTE]\n  > hi\n\nafter");
  assert.equal(out.match(/<div/g)?.length, out.match(/<\/div>/g)?.length);
});

test("every callout has an icon, and Obsidian aliases share their type's class", () => {
  const out = md.render("> [!tldr]\n> short");
  assert.match(out, /callout-abstract/);
  assert.match(out, /<svg class="callout-icon"/);
  assert.match(out, /callout-title-text">Tldr</); // shows the name as typed
  for (const name of ["info", "todo", "success", "failure", "danger", "bug", "example", "quote"]) {
    assert.match(md.render(`> [!${name}]\n> x`), new RegExp(`callout-${name}`), name);
  }
});

test("markdown in the title stays in the title", () => {
  const out = md.render("> [!tip] A title with **bold**, *italic* and `code`\n> The body.");
  assert.match(
    out,
    /callout-title-text">A title with <strong>bold<\/strong>, <em>italic<\/em> and <code>code<\/code><\/span>/,
  );
  assert.match(out, /<p>The body\.<\/p>/);
  assert.doesNotMatch(out, /<p>.*<strong>/);
});
