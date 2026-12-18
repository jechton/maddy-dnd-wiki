// Run with: node --test src/lib/email.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";

import { normalizeEmail } from "./email.ts";

test("gmail ignores dots and case", () => {
  assert.equal(normalizeEmail("Sam.Lee@Gmail.com"), "samlee@gmail.com");
  assert.equal(normalizeEmail("samlee@gmail.com"), "samlee@gmail.com");
  assert.equal(normalizeEmail("s.a.m.l.e.e@googlemail.com"), "samlee@gmail.com");
});

test("other providers keep their dots", () => {
  assert.equal(normalizeEmail("John.Smith@example.com"), "john.smith@example.com");
  assert.notEqual(
    normalizeEmail("john.smith@example.com"),
    normalizeEmail("johnsmith@example.com"),
  );
});

test("junk is lowercased and left alone", () => {
  assert.equal(normalizeEmail(" Nope "), "nope");
});
