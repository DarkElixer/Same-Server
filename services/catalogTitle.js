// Read language names from the runtime, with common catalog spellings as aliases.
const languageNames = new Intl.DisplayNames("en", { type: "language", fallback: "none" });
const languages = new Set(["bangla", "bangali", "oriya", "mandarin", "filipino", "punjabi"]);
for (const a of "abcdefghijklmnopqrstuvwxyz") {
  for (const b of "abcdefghijklmnopqrstuvwxyz") {
    const language = languageNames.of(a + b);
    if (language) languages.add(language.toLowerCase());
  }
}

function titleKey(value) {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .replace(/&/g, "and")
    .replace(/[^\p{L}\p{N}\p{M}]/gu, "");
}

const quality =
  /^(?:\d{3,4}p|[248]k|[uf]?hd|hdr10?|sd|web[ -]?dl|blu[ -]?ray|multi[ -]?audio|dual[ -]?audio|dubbed|subbed)$/i;
const category =
  /^(?:tv serials?|tv shows?|web series|series|movies?|latest movies?|dubbed movies?)(?: \d+k)?$/i;
const isLanguage = (word) => languages.has(word?.toLowerCase());

function stripTags(input) {
  let text = input.trim();
  let year;
  // Remove only trailing annotations. Titles can contain meaningful parentheses.
  while (text) {
    const tag = text.match(/\s*[\[(]([^[\]()]+)[\])]$/);
    if (!tag || !tag.index) break;
    const label = tag[1].trim();
    const date = label.match(/^(?:release date\s+(?:\d{1,2}[-/.]){2})?((?:18|19|20)\d{2})$/i);
    if (date) year = Number(date[1]);
    else if (!quality.test(label) && !isLanguage(label.split(/[\s|,/+-]/)[0])) break;
    text = text.slice(0, tag.index).trim();
  }
  return { text, year };
}

function catalogTitle(title, type) {
  const raw = title.normalize("NFKC").replace(/\s+/g, " ").trim();
  const tv = type === "series";
  const parts = raw.split(/\s+[-–—]\s+(?=[^|]+\|)/);
  const { text, year } = stripTags(parts[0]);
  const candidates = [];
  function add(value) {
    const name = value.trim();
    if (titleKey(name) && !candidates.includes(name)) candidates.push(name);
  }

  function addShow(name, channel) {
    add(name);
    // Some providers repeat their network name after the show title.
    const words = name.trim().split(" ");
    if (words.length > 1 && titleKey(channel[0]).length >= 3 &&
        titleKey(words.at(-1)) === titleKey(channel[0]) && !isLanguage(channel[0])) {
      add(words.slice(0, -1).join(" "));
    }
  }

  // A spaced colon separates the channel from the show. Keep normal subtitles intact.
  const prefix = tv && text.match(/^([^:]{1,50}?)\s*:\s+(.+)$/);
  if (prefix) {
    const channel = prefix[1].split(" ");
    if (channel.some(isLanguage) || /\btv\b/i.test(prefix[1])) {
      addShow(prefix[2], channel);
    } else {
      add(text);
      if (text.includes(" : ")) add(prefix[2]);
    }
  } else {
    // Direct links lose punctuation. A language followed by a category marks
    // the end of the title; a second language can delimit a channel prefix.
    const words = text.split(" ");
    const end = words.findIndex(
      (word, i) => i > 0 && isLanguage(word) && category.test(words.slice(i + 1).join(" ")),
    );
    if (end > 0) {
      const head = words.slice(0, end);
      const boundary = tv ? head.findIndex((word, i) => i > 0 && i <= 4 && isLanguage(word)) : -1;
      if (
        boundary > 0 &&
        boundary < head.length - 1 &&
        head[boundary].toLowerCase() === words[end].toLowerCase()
      ) {
        addShow(head.slice(boundary + 1).join(" "), head.slice(0, boundary));
      }
      add(head.join(" "));
    } else {
      const annotated = text.match(/^(.+?)\s+\(([^)]+)\)\s+[\w -]{1,30}$/);
      if (annotated && isLanguage(annotated[2])) {
        add(annotated[1]);
      } else {
        add(text);
        if (quality.test(words.at(-1))) add(words.slice(0, -1).join(" "));
        else if (tv && words.length >= 4 && isLanguage(words.at(-2))) {
          // A direct-link slug can end in a language and a platform label.
          add(words.slice(0, -2).join(" "));
        }
      }
    }
  }
  return { candidates, year };
}

module.exports = { catalogTitle, titleKey };
