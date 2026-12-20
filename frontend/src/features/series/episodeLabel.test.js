import { test } from "node:test";
import assert from "node:assert/strict";
import { episodeLabel } from "./episodeLabel.js";

test("episode cards prefer matched titles and fall back to provider names or episode numbers", () => {
  const item = { series_number: 101, name: "Episode 101 - The visitor" };
  assert.equal(episodeLabel({ ...item, series_name: "New arrival" }).title, "New arrival");
  assert.equal(episodeLabel(item).title, "The visitor");
  assert.equal(episodeLabel({ ...item, series_name: "2024-01-15" }).title, "Episode 101");
  assert.equal(episodeLabel({ series_number: 7 }).title, "Episode 7");
});
