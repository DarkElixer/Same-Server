import test from "node:test";
import assert from "node:assert/strict";
import { newestEntry, episodeOrder, episodeRanges } from "./seriesOrder.js";

test("default and existing latest links open newest first", () => {
  for (const search of ["", "episodes=latest", "range=2"]) {
    assert.equal(episodeOrder(new URLSearchParams(search)), "name-desc");
  }
  assert.equal(episodeOrder(new URLSearchParams("episodes=oldest")), "name-asc");
});

test("pick the latest season and episode numerically regardless of page order", () => {
  for (const field of ["season_number", "series_number"]) {
    const items = ["9", "101", "10"].map((number) => ({ [field]: number }));
    assert.equal(newestEntry(items, field), items[1]);
    assert.equal(newestEntry([], field), null);
  }
});

test("range labels follow the same provider pages in both directions", () => {
  const numbers = Array.from({ length: 101 }, (_, i) => 101 - i);
  const latest = episodeRanges(numbers, "name-desc");
  assert.equal(latest[0], "88–101");
  assert.equal(latest.at(-1), "1–3");
  assert.deepEqual(episodeRanges(numbers, "name-asc").slice(0, 2), ["1–3", "4–17"]);
});
