import { test } from "node:test";
import assert from "node:assert/strict";
import { csvCell, escapeLike, normalizeText } from "../src/lib/text.ts";

test("search ignores hamza, ta marbuta and diacritics", () => {
  assert.equal(normalizeText("الأسْعار"), normalizeText("الاسعار"));
  assert.equal(normalizeText("عبوة"), "عبوه");
});
test("LIKE wildcards are literal", () => assert.equal(escapeLike("50%_"), "50\\%\\_"));
test("CSV blocks formulas and escapes quotes", () => {
  assert.equal(csvCell("=1+1"), `"'=1+1"`);
  assert.equal(csvCell('a"b'), '"a""b"');
});
