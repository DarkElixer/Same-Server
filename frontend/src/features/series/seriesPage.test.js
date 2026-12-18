import test from "node:test";
import assert from "node:assert/strict";
import { QueryClient } from "@tanstack/react-query";
import { seriesPage } from "./useInfiniteSeriesScrolling.js";
import { catalogItem } from "../../util/catalog.js";

test("oldest-first pages include the partial final provider page and reuse cached pages", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  const requests = [];
  const load = async ({ page, seasonId }) => {
    requests.push([seasonId, page]);
    return { total_items: 32, data: [{ id: page }] };
  };
  const query = { movieId: "12", seasonId: "34" };
  for (const [page, expected] of [
    [1, 3],
    [2, 2],
    [3, 1],
  ]) {
    const result = await seriesPage(client, load, query, "name-asc", page);
    assert.equal(result.data[0].id, expected);
  }
  await seriesPage(client, load, query, "name-desc", 1);
  await seriesPage(client, load, { ...query, seasonId: "35" }, "name-desc", 1);
  assert.deepEqual(requests, [
    ["34", 1],
    ["34", 3],
    ["34", 2],
    ["35", 1],
  ]);
});

test("movie details retain the playback key and escape punctuation", () => {
  const item = catalogItem({ name: "Love & Light?", id: 42, is_series: "0" });
  assert.equal(item.play, "/movie/play/love-light-42");
  assert.equal(item.url, "/movie/42?title=Love%20%26%20Light%3F");
  assert.equal(item.poster, undefined);
  assert.equal(item.id, "vod-42");
});

test("series details keep both screenshot and catalog identifiers", () => {
  const item = catalogItem({ name: "The Show", id: 42, screenshots: 19, is_series: 1 });
  assert.equal(item.url, "/series/the-show-19-42");
  assert.equal(item.play, undefined);
});
