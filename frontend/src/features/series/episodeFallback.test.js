import test from "node:test";
import assert from "node:assert/strict";
import { mergeEpisode } from "./episodeFallback.js";

const extra = { title: "The visitor", description: "A surprise", still: "still.jpg" };
test("generic and date-only names allow a useful fallback", () => {
  const item = mergeEpisode({ series_name: "2025-01-02" }, { title: "Episode 1245", description: "" }, extra);
  assert.equal(item.series_name, extra.title);
  assert.equal(item.description, extra.description);
  assert.equal(item.tmdbStill, extra.still);
});
test("secondary sources only fill gaps", () => {
  const item = mergeEpisode(
    { series_name: "Portal title", screenshot_uri: "portal.jpg" },
    { title: "Episode 1", description: "TMDB description" },
    extra,
  );
  assert.equal(item.series_name, "Portal title");
  assert.equal(item.description, "TMDB description");
  assert.equal(item.tmdbStill, undefined);
  assert.equal(item.source, undefined);
  assert.equal(mergeEpisode({}, { title: "TMDB title" }, extra).series_name, "TMDB title");
});
