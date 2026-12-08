# v3 – List organization and image loading (`658c34f`)

## What changed
- **Search + A–Z on every list page** via `hooks/useListControls.js` and the existing `FilterDock`: live and movie/series categories, titles in a genre, search results, My List, seasons and episodes (live channels already had it).
- Genre and search-result pages load every page while filtering so results cover the whole list.
- **My List:** custom lists (stored on the favorite item), per-card list dropdown, list filter chips.
- **Watch history:** `util/history.js`, page at `/history`, fed from `saveProgress` (kept after an item completes, last 100).
- **Posters:** fade-in (`ui/Image.jsx`), service-worker cache for `tv.stream4k.cc` images (14 days, 400 entries; production build only), preconnect to the image host.

## Limits
- Seasons/episodes search and A–Z cover only the batches loaded so far.
- Everything is per-browser (localStorage); no cross-device sync.
- "New list…" uses a browser prompt; no rename or delete of lists.
- No nav-bar link to History (reachable from My List or `/history`).
- No resized images: needs a backend image proxy.

## Not verified
Never viewed in a browser.
