// Run with: node --test src/lib/infobox.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";

import { isSafeImage, parseInfobox } from "./infobox.ts";

test("special keys fill the header, the rest become rows in order", () => {
  const box = parseInfobox(
    "title: Goblin Camp\nimage: /img/12\ncaption: At dusk\nType: Settlement\nRuler: [[Grak the Loud]]",
  );
  assert.equal(box.title, "Goblin Camp");
  assert.equal(box.image, "/img/12");
  assert.equal(box.caption, "At dusk");
  assert.deepEqual(box.rows, [
    ["Type", "Settlement"],
    ["Ruler", "[[Grak the Loud]]"],
  ]);
});

test("special keys ignore case, and values keep later colons", () => {
  const box = parseInfobox("TITLE: Moot\nTime: 10:30");
  assert.equal(box.title, "Moot");
  assert.deepEqual(box.rows, [["Time", "10:30"]]);
});

test("junk lines are skipped", () => {
  const box = parseInfobox("no colon here\n: no key\nEmpty:\n\nKept: yes");
  assert.deepEqual(box.rows, [["Kept", "yes"]]);
});

test("only this wiki's uploads and https pictures are allowed", () => {
  assert.ok(isSafeImage("/img/12"));
  assert.ok(isSafeImage("https://example.com/a.png"));
  assert.ok(!isSafeImage("/img/12/../../x"));
  assert.ok(!isSafeImage("http://example.com/a.png"));
  assert.ok(!isSafeImage("javascript:alert(1)"));
  assert.ok(!isSafeImage("data:image/png;base64,AAAA"));
  assert.ok(!isSafeImage("//evil.com/a.png"));
});
