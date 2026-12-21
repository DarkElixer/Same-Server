const { test } = require("node:test");
const assert = require("node:assert/strict");
const axios = require("axios");
const { fallback, mazeEpisodes } = require("./episodeFallback");
const { readEpisodes, feedFor } = require("./sonyEpisodes");
const { encodeIndex } = require("./episodeIndex");

const show = "taarakmehtakaooltahchashmah";
const xml = `<url><loc>https://www.sonyliv.com/shows/taarak-mehta-ka-ooltah-chashmah-1700000084/title-1000</loc>
<video:title><![CDATA[Taarak Mehta Ka Ooltah Chashmah – Test title]]></video:title>
<video:description><![CDATA[Synopsis]]></video:description>
<video:thumbnail_loc><![CDATA[https://origin-staticv2.sonyliv.com/landscape_thumb/example_ep1245.jpg]]></video:thumbnail_loc></url>`;

test("index keeps only contiguous ranges from the same verified feed", () => {
  const entries = new Map([
    ["a:2", { part: 5 }],
    ["a:1", { part: 5 }],
    ["a:3", null],
    ["a:4", { part: 5 }],
    ["a:5", { part: 2 }],
  ]);
  assert.equal(encodeIndex(entries), "a:1:2:5\na:4:4:5\na:5:5:2");
  assert.ok(feedFor(show, 1245) > 0);
});

test("official feed requires a trusted image origin and episode number", () => {
  assert.equal(readEpisodes(xml)[0].number, 1245);
  assert.deepEqual(readEpisodes(xml.replace("ep1245", "promo")), []);
  assert.deepEqual(readEpisodes(xml.replace("origin-staticv2.sonyliv.com", "example.org")), []);
});

test("simultaneous and repeat lookups share a single server download", async (t) => {
  const get = t.mock.method(axios, "get", async () => ({ data: xml }));
  const query = { title: "Taarak Mehta Ka Ooltah Chashmah", season: 1, numbers: [1245] };
  const [a, b] = await Promise.all([fallback(query), fallback(query)]);
  assert.deepEqual(a, b);
  assert.equal(a[1245].title, "Test title");
  assert.equal(a[1245].description, "Synopsis");
  assert.deepEqual(await fallback(query), a);
  assert.equal(get.mock.callCount(), 1);
});

test("invalid and oversized requests never trigger upstream calls", async (t) => {
  const get = t.mock.method(axios, "get", async () => {
    throw Error("unexpected");
  });
  for (const numbers of [[-1], ["1"], [Infinity], Array(15).fill(1), []]) {
    assert.deepEqual(await fallback({ title: "Series", season: 1, numbers }), {});
  }
  assert.equal(get.mock.callCount(), 0);
});

test("TVmaze needs an unambiguous title and year and verifies the season", async () => {
  const shows = [2008, 2018].map((year) => ({
    show: { name: "Example", id: year, premiered: year + "-01-01" },
  }));
  const request = async (path) => {
    if (path.startsWith("search/")) return shows;
    if (path === "shows/2008/seasons") return [{ number: 1, id: 100 }];
    assert.equal(path, "seasons/100/episodes");
    return [1, 2].map((season) => ({
      season,
      type: "regular",
      number: season,
      name: "Pilot",
      summary: "<p>Plot</p>",
    }));
  };
  assert.equal(await mazeEpisodes("Example", undefined, 1, request), null);
  const result = await mazeEpisodes("Example", 2008, 1, request);
  assert.equal(result[1].description, "Plot");
  assert.equal(result[2], undefined);
});

test("a burst of unique lookups cannot create a queue of downloads", async (t) => {
  const get = t.mock.method(axios, "get", async () => ({ data: [] }));
  const queries = Array.from({ length: 20 }, (_, i) =>
    fallback({ title: "Fixture " + i, season: 1, numbers: [1] }),
  );
  await Promise.all(queries);
  assert.equal(get.mock.callCount(), 2);
});
