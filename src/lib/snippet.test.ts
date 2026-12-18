// Run with: node --test src/lib/snippet.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";

import { plain, snippet } from "./snippet.ts";

test("plain drops markdown marks but keeps the words", () => {
  assert.equal(
    plain("## Hi\n**bold** and [[Grak the Loud|Grak]] see [[Goblin Camp]] and [docs](http://x.y)"),
    "Hi bold and Grak see Goblin Camp and docs",
  );
  assert.equal(plain("![banner|200](/img/1) text"), "text");
});

test("snippet centres on the match, ignoring case", () => {
  const body = "a".repeat(100) + " The Goblin Camp sits here " + "b".repeat(100);
  const s = snippet(body, "goblin camp");
  assert.equal(s.match, "Goblin Camp");
  assert.ok(s.before.startsWith("…") && s.after.endsWith("…"));
  assert.ok(s.before.length <= 62 && s.after.length <= 62);
});

test("snippet at the start has no leading ellipsis", () => {
  const s = snippet("Goblin camp is north.", "goblin");
  assert.deepEqual(s, { before: "", match: "Goblin", after: " camp is north." });
});

test("a title-only match falls back to the start of the page", () => {
  const s = snippet("x".repeat(300), "zzz");
  assert.equal(s.match, "");
  assert.equal(s.after, "x".repeat(120) + "…");
});
