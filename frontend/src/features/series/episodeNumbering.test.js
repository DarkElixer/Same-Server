import test from "node:test";
import assert from "node:assert/strict";
import { episodeNumbering } from "./episodeNumbering.js";

test("split catalogs use the original episode number in a single TMDB season", () => {
  assert.deepEqual(episodeNumbering(5, ["402", "401"], { seasons: 1 }), { season: 1, offset: 0 });
  assert.deepEqual(episodeNumbering(2, ["2", "1"], { seasons: 1 }), { season: 2, offset: 0 });
});

test("absolute episode numbers convert only at a verified season boundary", () => {
  const show = { seasons: 3, episodeCounts: { 0: 3, 1: 12, 2: 8, 3: 6 } };
  assert.deepEqual(episodeNumbering(3, ["26", "22", "21"], show), { season: 3, offset: 20 });
  for (const numbers of [[], [1, 2], [3, 4], [21, 27], ["bad", "21"]]) {
    assert.deepEqual(episodeNumbering(3, numbers, show), { season: 3, offset: 0 });
  }
  assert.equal(episodeNumbering(3, [21], { episodeCounts: { 1: 20, 3: 4 } }).offset, 0);
  assert.equal(episodeNumbering(0, [2], show).season, 0);
});
