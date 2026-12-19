const test = require("node:test");
const assert = require("node:assert/strict");
const { seasonMetadata, titleMetadata } = require("./tmdb");

const response = (data) => ({ ok: true, json: async () => data });

test("season metadata matches the show and maps stills by episode number, sharing lookups", async () => {
  const urls = [];
  const request = async (url, options) => {
    assert.equal(options.headers.Authorization, "Bearer test-token");
    urls.push(url);
    if (url.includes("/search/")) {
      assert.equal(new URL(url).searchParams.get("query"), "Night Train");
      return response({
        results: [
          { id: 7, name: "Night Train", first_air_date: "2025-02-02" },
          { id: 8, name: "Night Train", first_air_date: "2008-02-02" },
        ],
      });
    }
    assert.match(url, /tv\/7\/season\/2\?/);
    return response({
      episodes: [
        {
          season_number: 2,
          episode_number: 9,
          name: "Arrival",
          overview: " Dawn. ",
          still_path: "/nine.jpg",
        },
        { season_number: 2, episode_number: 1, still_path: null },
        { season_number: 1, episode_number: 3 },
      ],
    });
  };
  const query = { title: "Night Train (English) Netflix", season: 2, year: 2025 };
  const [data] = await Promise.all([1, 2].map(() => seasonMetadata(query, "test-token", request)));
  assert.equal(urls.length, 2);
  assert.deepEqual(data.episodes[9], {
    title: "Arrival",
    description: "Dawn.",
    still: "https://image.tmdb.org/t/p/w300/nine.jpg",
  });
  assert.equal(data.episodes[1].still, undefined);
  assert.equal(data.episodes[3], undefined);
});

test("missing credentials, invalid seasons and ambiguous names leave the catalog alone", async () => {
  const query = { title: "Twins", season: 1 };
  assert.equal(await seasonMetadata(query, "", assert.fail), null);
  assert.equal(await seasonMetadata({ ...query, season: -1 }, "token", assert.fail), null);
  const ambiguous = async () =>
    response({
      results: [
        { id: 1, name: "Twins" },
        { id: 2, name: "Twins" },
      ],
    });
  assert.equal(await seasonMetadata(query, "token", ambiguous), null);
});

test("upstream errors do not poison the cache", async () => {
  const query = { title: "Temporary", season: 1 };
  await assert.rejects(seasonMetadata(query, "token", async () => ({ ok: false })));
  assert.equal(await seasonMetadata(query, "token", async () => response({ results: [] })), null);
});

test("movie cards share a search with the full details and never fetch credits for a card", async () => {
  const urls = [];
  const request = async (url) => {
    urls.push(url);
    if (urls.length === 1) {
      const search = new URL(url);
      assert.equal(search.pathname, "/3/search/movie");
      assert.equal(search.searchParams.get("primary_release_year"), "1996");
      assert.equal(search.searchParams.get("query"), "The English Patient");
      return response({
        results: [
          {
            id: 12,
            title: "The English Patient",
            release_date: "1996-11-15",
            vote_average: 7.36,
            vote_count: 200,
            poster_path: "/poster.jpg",
            backdrop_path: "/background.jpg",
          },
        ],
      });
    }
    return response({
      runtime: 162,
      genres: [{ name: "Drama" }],
      credits: {
        cast: [{ name: "Juliette Binoche" }],
        crew: [{ job: "Director", name: "Anthony Minghella" }],
      },
    });
  };
  const movie = { type: "movie", title: "The English Patient (Hindi-Netflix) (4K)", year: 1996 };
  const card = await titleMetadata(movie, "token", request);
  assert.equal(urls.length, 1);
  assert.equal(card.rating, "7.4");
  assert.equal(card.poster, "https://image.tmdb.org/t/p/w500/poster.jpg");
  assert.equal(card.backdrop, "https://image.tmdb.org/t/p/original/background.jpg");
  const details = await titleMetadata({ ...movie, details: true }, "token", request);
  assert.equal(urls.length, 2);
  assert.match(urls[1], /movie\/12\?.*append_to_response=credits/);
  assert.equal(details.runtime, 162);
  assert.equal(details.director, "Anthony Minghella");
  assert.equal(details.actors, "Juliette Binoche");
  assert.equal(details.genre, "Drama");
});

test("series use channel-free names, season counts and creators without an unrated score", async () => {
  const request = async (url) =>
    url.includes("search/tv")
      ? response({
          results: [
            { id: 13, name: "The Bridge", first_air_date: "2011-09-21", vote_count: 0, vote_average: 7 },
          ],
        })
      : response({ number_of_seasons: 4, created_by: [{ name: "Hans Rosenfeldt" }] });
  const series = { type: "series", title: "Colors Tv Hindi : The Bridge", year: 2011, details: true };
  const data = await titleMetadata(series, "token", request);
  assert.equal(data.rating, undefined);
  assert.equal(data.seasons, 4);
  assert.equal(data.director, "Hans Rosenfeldt");
  assert.equal(data.path, "tv/13");
  assert.equal(await titleMetadata({ ...series, year: 2012 }, "token", request), null);
  assert.equal(await titleMetadata({ ...series, type: "live" }, "token", assert.fail), null);
});

test("a burst of cards shares queued searches without dropping the hero", async () => {
  let calls = 0;
  let active = 0;
  let peak = 0;
  const request = async (url) => {
    calls++;
    peak = Math.max(peak, ++active);
    const title = new URL(url).searchParams.get("query");
    await new Promise((resolve) => setImmediate(resolve));
    active--;
    return response({ results: [{ id: 100, title }] });
  };
  const card = (i) => titleMetadata({ title: "Example " + i, type: "movie" }, "token", request);
  const results = await Promise.all([...Array.from({ length: 10 }, (_, i) => card(i)), card(9)]);
  assert.equal(peak, 6);
  assert.equal(calls, 10);
  assert.equal(results.at(-1).title, "Example 9");
});

test("Sony SAB serials match by show name on direct visits and catalog navigation", async () => {
  const request = async (url) => {
    if (url.includes("/search/")) {
      assert.equal(new URL(url).searchParams.get("query"), "Pushpa Impossible");
      return response({ results: [{ id: 203769, name: "Pushpa Impossible", first_air_date: "2022-06-06" }] });
    }
    return response({ episodes: [{ season_number: 1, episode_number: 1, name: "Meeting The Principal" }] });
  };
  for (const input of [
    { title: "Sony Sab Hindi Pushpa Impossible Hindi Tv Serials" },
    { title: "Sony Sab Hindi : Pushpa Impossible - HINDI | TV SERIALS", year: 2022 },
  ]) {
    const data = await seasonMetadata({ ...input, season: 1 }, "test", request);
    assert.equal(data.episodes[1].title, "Meeting The Principal");
  }
});
