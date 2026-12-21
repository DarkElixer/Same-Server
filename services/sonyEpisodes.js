const { titleKey } = require("./catalogTitle");
const axios = require("axios");

const root = "https://www.sonyliv.com/sitemaps/episode";
async function sitemap(part) {
  const url = part ? root + "/episode-" + part + ".xml" : root + ".xml";
  const { data } = await axios.get(url, {
    timeout: 12000,
    maxRedirects: 0,
    maxContentLength: 3 * 1024 * 1024,
    responseType: "text",
  });
  return data;
}

function readEpisodes(xml) {
  const entries = [];
  for (const block of xml.split("<url>").slice(1)) {
    const link = block.match(/<loc>https:\/\/www\.sonyliv\.com\/shows\/([\w-]+)-(\d+)\/([\w-]+)<\/loc>/);
    const image = block.match(
      /<video:thumbnail_loc><!\[CDATA\[https:\/\/(?:origin-staticv2\.sonyliv|images\.slivcdn)\.com\/([\w./-]+)\]\]>/,
    )?.[1];
    const number = image?.match(/(?:^|[^a-z])ep(?:isode)?[_-]?0*(\d{1,6})(?!\d)/i)?.[1];
    if (!link || !number || image.includes("..")) continue;
    const field = (name) =>
      block.match(new RegExp("<video:" + name + "><!\\[CDATA\\[([\\s\\S]*?)\\]\\]>"))?.[1].trim();
    entries.push({
      show: titleKey(link[1]),
      number: Number(number),
      id: link[3],
      title: field("title"),
      description: field("description"),
      still: "https://images.slivcdn.com/" + image + "?w=320&q=high",
    });
  }
  return entries;
}

module.exports = { readEpisodes, sitemap };

const feeds = new Map();
function readIndex() {
  const fs = require("node:fs");
  const path = require("node:path");
  const rows = fs.readFileSync(path.join(__dirname, "sonyEpisodes.idx"), "utf8").trim().split("\n");
  for (const row of rows) {
    const [key, start, end, part] = row.split(":");
    if (!feeds.has(key)) feeds.set(key, []);
    feeds.get(key).push({ start: +start, end: +end, part: +part });
  }
}

function feedFor(key, number) {
  if (!feeds.size) readIndex();
  return feeds.get(key)?.find(({ start, end }) => number >= start && number <= end)?.part;
}

async function loadFeed(part) {
  const result = Object.create(null);
  for (const entry of readEpisodes(await sitemap(part))) {
    const key = entry.show + ":" + entry.number;
    if (key in result) {
      result[key] = null;
      continue;
    }
    const pieces = entry.title?.split(/\s+[-–—]\s+/) || [];
    const title = titleKey(pieces[0]) === entry.show ? pieces.slice(1).join(" – ") : entry.title;
    result[key] = { title, description: entry.description, still: entry.still };
  }
  return result;
}

module.exports.feedFor = feedFor;
module.exports.loadFeed = loadFeed;
