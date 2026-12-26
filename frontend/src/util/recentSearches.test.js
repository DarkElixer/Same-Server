import test from "node:test";
import assert from "node:assert/strict";
import { addSearch } from "./recentSearches.js";

test("a repeated search moves to the front instead of appearing twice", () => {
  assert.deepEqual(addSearch(["love", "war"], "War"), ["War", "love"]);
});

test("only the eight newest searches are kept", () => {
  const terms = ["1", "2", "3", "4", "5", "6", "7", "8"];
  assert.deepEqual(addSearch(terms, "9"), ["9", ...terms.slice(0, 7)]);
});
