const { test } = require("node:test");
const assert = require("node:assert/strict");
const { catalogTitle, titleKey } = require("./catalogTitle");
const { titleMetadata, seasonMetadata } = require("./tmdb");

test("catalog labels can change without adding a provider or language rule", () => {
  for (const [title, expected] of [
    ["North TV Spanish : La Casa - Spanish | TV Serials", "La Casa"],
    ["North Spanish La Casa Spanish TV Serials", "La Casa"],
    ["Great Film (Polish-AnyStream) [1080p]", "Great Film"],
    ["A New Show (Bangla-Hoichoi)", "A New Show"],
    ["Living the Dream (English) Netflix", "Living the Dream"],
    ["An Adventure (Punjabi-KABLEONE) (4K)", "An Adventure"],
    ["The English Patient (Hindi-Netflix) (4K)", "The English Patient"],
    ["Bazaar (Murder in the Building) (Polish)", "Bazaar (Murder in the Building)"],
    ["Dune: Part Two (Italian)", "Dune: Part Two"],
    ["2001: A Space Odyssey", "2001: A Space Odyssey"],
    ["1917", "1917"],
  ]) {
    assert.equal(catalogTitle(title, "series").candidates[0], expected, title);
  }
});

test("years are extracted only from annotations and accents preserve non-Latin vowels", () => {
  assert.equal(catalogTitle("Dada (Release Date 24-12-2026)", "movie").year, 2026);
  assert.equal(catalogTitle("1917", "movie").year, undefined);
  assert.equal(titleKey("Amélie & Co."), titleKey("Amelie and Co"));
  assert.notEqual(titleKey("दिन"), titleKey("दीन"));
});

test("channel fallback is bounded and the same show is used for title and episodes", async () => {
  const input = { type: "series", title: "NewStation : The Lighthouse (2023)", details: true };
  const queries = [];
  const request = async (url) => {
    const { pathname, searchParams } = new URL(url);
    let data;
    if (pathname.includes("search/tv")) {
      queries.push(searchParams.get("query"));
      assert.equal(searchParams.get("first_air_date_year"), "2023");
      data = {
        results:
          queries.length === 1
            ? []
            : [{ id: 409, original_name: "The Lighthouse", first_air_date: "2023-02-01" }],
      };
    } else if (pathname === "/3/tv/409") {
      data = {
        number_of_seasons: 2,
        seasons: [
          { season_number: 0, episode_count: 2 },
          { season_number: 1, episode_count: 12 },
          { season_number: 2, episode_count: 8 },
        ],
      };
    } else {
      assert.equal(pathname, "/3/tv/409/season/1");
      data = { episodes: [] };
    }
    return { ok: true, json: async () => data };
  };
  const item = await titleMetadata(input, "test", request);
  const season = await seasonMetadata({ ...input, season: 1 }, "test", request);
  assert.deepEqual(queries, ["NewStation : The Lighthouse", "The Lighthouse"]);
  assert.equal(item.path, "tv/" + season.id);
  assert.deepEqual(item.episodeCounts, { 1: 12, 2: 8 });
});

test("an ambiguous full title cannot select a different show via its subtitle", async () => {
  let calls = 0;
  const title = "City : Mystery";
  const request = async () => {
    calls++;
    return {
      ok: true,
      json: async () => ({
        results: [
          { id: 11, name: title },
          { id: 12, name: title },
        ],
      }),
    };
  };
  assert.equal(await titleMetadata({ title, type: "series" }, "test", request), null);
  assert.equal(calls, 1);
});

test("direct links prefer the full name before removing a possible platform suffix", () => {
  assert.deepEqual(catalogTitle("Living The Dream English StreamHub", "series").candidates, [
    "Living The Dream English StreamHub",
    "Living The Dream",
  ]);
  assert.deepEqual(catalogTitle("Star Trek: Discovery", "series").candidates, ["Star Trek: Discovery"]);
  assert.equal(catalogTitle("New TV: City Stories", "series").candidates[0], "City Stories");
});

test("a repeated channel suffix is a fallback for catalog and direct-link titles", () => {
  for (const title of [
    "Sony Set Hindi : Adaalat Sony - HINDI | TV SERIALS",
    "Sony Set Hindi Adaalat Sony Hindi Tv Serials",
  ]) {
    assert.deepEqual(catalogTitle(title, "series").candidates.slice(0, 2), ["Adaalat Sony", "Adaalat"]);
  }
  assert.deepEqual(catalogTitle("North TV Spanish : La Casa Sur", "series").candidates, ["La Casa Sur"]);
});
