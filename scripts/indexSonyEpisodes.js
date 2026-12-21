// Run offline when Sony LIV refreshes its public sitemaps. Only publish lookup
// keys and shard numbers. The app verifies each match against the current feed.
const { readEpisodes, sitemap } = require("../services/sonyEpisodes");
const { encodeIndex } = require("../services/episodeIndex");
const { writeFile } = require("node:fs/promises");
const { join } = require("node:path");

async function build() {
  const index = await sitemap();
  const parts = [...index.matchAll(/\/episode-(\d+)\.xml/g)].map((m) => Number(m[1]));
  if (!parts.length || parts.length > 120) throw new Error("Unexpected sitemap size");
  const found = new Map();
  const pending = [...parts];
  async function worker() {
    while (pending.length) {
      const part = pending.shift();
      let xml;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          xml = await sitemap(part);
          break;
        } catch (err) {
          if (attempt === 2) throw new Error("Sitemap " + part + ": " + err.message);
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }
      const entries = readEpisodes(xml);
      for (const { show, number, id } of entries) {
        const key = show + ":" + number;
        if (!found.has(key)) found.set(key, { id, part });
        else if (found.get(key)?.id !== id) found.set(key, null);
      }
      console.log(part, entries.length);
    }
  }
  await Promise.all([worker(), worker()]);
  const keys = [...found.keys()].sort().filter((key) => found.get(key));
  const data = encodeIndex(found);
  if (!keys.length || Buffer.byteLength(data) > 2 * 1024 * 1024) throw new Error("Unexpected index size");
  await writeFile(join(__dirname, "../services/sonyEpisodes.idx"), data + "\n");
  console.log("Indexed", keys.length);
}

build().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
