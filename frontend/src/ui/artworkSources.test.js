import test from "node:test";
import assert from "node:assert/strict";
import { artworkSources } from "./artworkSources.js";

const base = "https://image.tmdb.org/t/p/";
const backdrop = base + "original/night.jpg";

test("keep original hero for large screens, cap mobile and reduce data on constrained connections", () => {
  assert.equal(artworkSources(backdrop, "hero", {}, 1920).src, backdrop);
  assert.equal(artworkSources(backdrop, "hero", {}, 390).src, base + "w1280/night.jpg");
  for (const connection of [{ saveData: true }, { effectiveType: "3g" }, { effectiveType: "slow-2g" }]) {
    const image = artworkSources(backdrop, "hero", connection, 1920);
    assert.equal(image.src, base + "w780/night.jpg");
    assert.equal(image.srcSet, undefined);
  }
});

test("use role-specific thumbnails and preserve signed or non-TMDB URLs", () => {
  const poster = base + "w500/poster.jpg";
  assert.match(artworkSources(poster, "poster").srcSet, /w342\/poster.jpg 342w/);
  assert.match(artworkSources(poster, "portrait").srcSet, /w780\/poster.jpg 780w/);
  assert.equal(artworkSources(poster, "mini").src, base + "w185/poster.jpg");
  assert.equal(
    artworkSources(base + "w300/still.jpg", "still", { saveData: true }).src,
    base + "w185/still.jpg",
  );
  for (const src of [poster + "?signature=abc", "https://example.org/original/night.jpg", undefined]) {
    assert.deepEqual(artworkSources(src, "hero"), { src });
  }
});
