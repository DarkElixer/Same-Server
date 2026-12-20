import test from "node:test";
import assert from "node:assert/strict";
import { QueryClient } from "@tanstack/react-query";
import { catalogEntry, restoreCatalog } from "./catalogCache.js";

function client() {
  return new QueryClient({
    defaultOptions: { queries: { gcTime: Infinity, staleTime: Infinity, retry: false } },
  });
}

test("persist display fields without portal commands, account, unkeyed search or stream queries", () => {
  const source = client();
  for (const key of ["movieLink", "seriesLink", "channelLink", "profile", "vodSearch", "searchSuggestions"]) {
    source.setQueryData([key], "private");
  }
  source.setQueryData(["vodRow", "*"], { data: [{ id: 8, name: "Movie", cmd: "private" }] });
  const entries = source.getQueryCache().getAll().map(catalogEntry).filter(Boolean);
  assert.equal(entries.length, 1);
  assert.deepEqual(entries[0].state.data.data, [{ id: 8, name: "Movie" }]);
  assert.equal(JSON.stringify(entries).includes("private"), false);
});

test("restored pages refresh despite infinite stale time and survive network errors", async () => {
  const key = ["seriesPage", "123", "41", 1];
  const source = client();
  source.setQueryData(key, { data: [{ series_number: 2, series: [2, 1] }] });
  const saved = catalogEntry(source.getQueryCache().find({ queryKey: key }));
  const reopened = client();
  restoreCatalog(reopened, [saved]);
  assert.equal(reopened.getQueryData(key).data[0].series_number, 2);
  await assert.rejects(
    reopened.fetchQuery({
      queryKey: key,
      queryFn: async () => {
        throw new Error("offline");
      },
    }),
  );
  assert.equal(reopened.getQueryData(key).data[0].series_number, 2);
  const fresh = { data: [{ series_number: 3 }] };
  await reopened.fetchQuery({ queryKey: key, queryFn: async () => fresh });
  assert.deepEqual(reopened.getQueryData(key), fresh);
});

test("expired snapshots and late disk reads cannot overwrite newer results", () => {
  const key = ["vodCategories"];
  const source = client();
  source.setQueryData(key, [{ title: "Yesterday" }], { updatedAt: 100 });
  const saved = catalogEntry(source.getQueryCache().find({ queryKey: key }));
  const reopened = client();
  restoreCatalog(reopened, [saved]);
  assert.equal(reopened.getQueryData(key), undefined);
  reopened.setQueryData(key, [{ title: "Today" }], { updatedAt: 200 });
  restoreCatalog(reopened, [saved], 300);
  assert.equal(reopened.getQueryData(key)[0].title, "Today");
});

test("keep list order and page parameters aligned while bounding long seasons", () => {
  const source = client();
  const key = ["series", { movieId: "12", seasonId: "41" }, "name-desc"];
  const pageParams = [2, 3, 4, 5];
  const pages = pageParams.map((id) => ({
    data: [
      { id, series: [3, 2, 1] },
      { id: 42, series: [3, 2, 1] },
    ],
  }));
  source.setQueryData(key, { pages, pageParams });
  const { state } = catalogEntry(source.getQueryCache().find({ queryKey: key }));
  assert.deepEqual(state.data.pageParams, [2, 3, 4]);
  assert.deepEqual(
    state.data.pages.map((p) => p.data[0].id),
    [2, 3, 4],
  );
  assert.deepEqual(state.data.pages[0].data[0].series, [3, 2, 1]);
  assert.equal(state.data.pages[0].data[1].series, undefined);
  assert.equal(pages.length, 4);
});

test("channel lists retain the playback ID and logo without saving stream commands", () => {
  const source = client();
  const key = ["live", "4"];
  const channel = { id: 7, name: "News", logo: "news.png", cmd: "ffrt http://localhost/ch/801?token=secret" };
  source.setQueryData(["liveCategories"], [{ id: 4, title: "Local", token: "secret" }]);
  source.setQueryData(key, {
    pages: [{ data: [channel], total_items: 50, max_page_items: 14 }],
    pageParams: [1],
  });
  const entries = source.getQueryCache().getAll().map(catalogEntry);
  assert.doesNotMatch(JSON.stringify(entries), /secret|ffrt|localhost/);
  const reopened = client();
  restoreCatalog(reopened, entries);
  assert.deepEqual(reopened.getQueryData(["liveCategories"]), [{ id: 4, title: "Local" }]);
  const page = reopened.getQueryData(key).pages[0];
  assert.deepEqual(page.data, [{ id: 7, name: "News", logo: "news.png", playbackId: "801" }]);
  assert.equal(page.total_items, 50);
  assert.equal(page.max_page_items, 14);
  assert.equal(reopened.getQueryState(key).isInvalidated, true);
});

test("movie and series category pages reopen in order and refresh in place", async () => {
  const source = client();
  const key = ["vod", "123"];
  const data = {
    pages: [0, 1, 2, 3].map(id => ({
      data: [{ id, name: "Title", is_series: id % 2, screenshots: 22, cmd: "secret" }],
      total_items: 4,
      max_page_items: 1,
    })),
    pageParams: [1, 2, 3, 4],
  };
  source.setQueryData(key, data);
  const saved = catalogEntry(source.getQueryCache().find({ queryKey: key }));
  const reopened = client();
  restoreCatalog(reopened, [saved]);
  const restored = reopened.getQueryData(key);
  assert.deepEqual(restored.pageParams, [1, 2, 3]);
  assert.deepEqual(restored.pages.map(p => p.data[0].is_series), [0, 1, 0]);
  assert.doesNotMatch(JSON.stringify(restored), /secret/);
  const refresh = reopened.fetchQuery({ queryKey: key, queryFn: async () => data });
  assert.equal(reopened.getQueryData(key), restored);
  await refresh;
  assert.deepEqual(reopened.getQueryData(key), data);
});

test("restore search pages and six suggestions separately without commands", () => {
  const source = client();
  const rows = Array.from({ length: 10 }, (_, id) => ({ id, name: "Show " + id, cmd: "private" }));
  const page = { data: rows, total_items: 45, max_page_items: 10 };
  const results = ["vodSearch", "Show"];
  const suggestions = ["searchSuggestions", "Show"];
  source.setQueryData(results, { pages: [page, page, page, page], pageParams: [1, 2, 3, 4] });
  source.setQueryData(suggestions, page);
  source.setQueryData(["searchSuggestions", "S"], page);
  source.setQueryData(["vodSearch", " "], { pages: [page], pageParams: [1] });
  const entries = source.getQueryCache().getAll().map(catalogEntry).filter(Boolean);
  assert.equal(entries.length, 2);
  assert.doesNotMatch(JSON.stringify(entries), /private/);
  const reopened = client();
  restoreCatalog(reopened, entries);
  assert.deepEqual(reopened.getQueryData(results).pageParams, [1, 2, 3]);
  assert.equal(reopened.getQueryData(results).pages[0].total_items, 45);
  assert.equal(reopened.getQueryData(suggestions).data.length, 6);
  assert.equal(reopened.getQueryState(suggestions).isInvalidated, true);
  assert.equal(reopened.getQueryState(results).isInvalidated, true);
});
