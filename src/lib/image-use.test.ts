// Run with: node --test src/lib/image-use.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";

import { usesImage } from "./image-use.ts";

test("matches the exact image, not one it is a prefix of", () => {
  assert.equal(usesImage("![x](/img/12)", 12), true);
  assert.equal(usesImage("![x](/img/12)", 1), false);
  assert.equal(usesImage("![x](/img/123) and ![y](/img/1)", 1), true);
  assert.equal(usesImage("/img/12", 12), true); // at the very end of the text
  assert.equal(usesImage("no images here", 12), false);
});
