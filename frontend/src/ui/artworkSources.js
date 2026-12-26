// Only resize TMDB assets. Provider URLs can be signed or use unrelated paths.
const formats = {
  hero: [780, 1280],
  portrait: [500, 780],
  wide: [300, 780],
  poster: [185, 342, 500],
  mini: [92, 185],
  still: [185, 300],
};

export function artworkSources(
  url,
  kind,
  connection = {},
  viewport = typeof window === "undefined" ? 0 : window.innerWidth,
) {
  const path = /^https:\/\/image\.tmdb\.org\/t\/p\/(?:original|w\d+)\/([\w-]+\.jpg)$/.exec(url)?.[1];
  if (!path || !formats[kind]) return { src: url };
  const at = (width) => `https://image.tmdb.org/t/p/w${width}/${path}`;
  const low = connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType);
  const widths = formats[kind];
  const src = at(low ? widths[0] : widths[widths.length - 1]);
  if (low) return { src, crossOrigin: "anonymous" };
  if (kind === "hero" && viewport >= 1800) {
    return { src: url, crossOrigin: "anonymous" };
  }
  const sizes = {
    hero: "100vw",
    portrait: "100vw",
    wide: "(max-width: 600px) 42vw, 320px",
    poster: "(max-width: 600px) 145px, (min-width: 1600px) 260px, 190px",
    mini: "80px",
    still: "(max-width: 650px) 40vw, 270px",
  };
  return {
    src,
    crossOrigin: "anonymous",
    sizes: sizes[kind],
    srcSet: widths.map((width) => at(width) + " " + width + "w").join(", "),
  };
}
