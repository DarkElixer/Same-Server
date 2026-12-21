# Episode fallback

Series pages and the player request missing episode fields in batches of up to
14 after the primary season query finishes. The catalog and TMDB keep priority.
The video player never waits for this endpoint.

## Sources

- Sony LIV publishes an [episode sitemap index](https://www.sonyliv.com/sitemaps/episode.xml).
  The committed index maps normalized show names and consecutive episode ranges
  to feed numbers. Only use unambiguous numbers found in official thumbnail
  filenames for single-season or first-season lookups. The server rechecks the
  show and number in the current feed. Each request reads at most two Sony feeds.
- [TVmaze](https://www.tvmaze.com/api) supplies missing episodes for unique title
  matches with the same premiere year when known, season and regular episode
  number. The UI links to TVmaze and its CC BY-SA license.
- If no image is available, playback can supply a 288 × 162 frame from the
  existing video. The current browser tab retains up to 48 JPEGs of at most
  32 KiB each. No video or frame is uploaded for this step. Unplayed episodes
  without artwork retain their poster.

## Refreshing the Sony index

Run `node scripts/indexSonyEpisodes.js` from the repository root when feed
assignments change or new shows are needed. This is a separate maintenance
job. It reads the full public feed with two workers and writes only
`services/sonyEpisodes.idx`. Review the diff and run `npm test` before shipping
the updated file. The server loads the index once on first use.

## Resource limits

Each server process shares concurrent requests for the same feed or season.
It accepts up to two concurrent fallback jobs and 15 cold starts per minute.
A busy server returns available fields without queuing additional downloads.
Entries expire after six hours, or five minutes for misses. The cache evicts
least recently used entries at 128 entries or 6 MiB of serialized data. Runtime
objects and in-flight downloads use additional memory. No runtime cache files
are written. Metadata may remain incomplete when an upstream feed is unavailable,
an episode lacks an identifier, or its numbering differs.
