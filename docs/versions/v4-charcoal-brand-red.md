# v4 – Charcoal and brand red

## What changed
- New tokens, font (Urbanist) and motion across every page, the player and the TV layout. See [DESIGN.md](../DESIGN.md).
- Phone tab bar, top nav, home feed switch and title tabs share one sliding-pill pattern.
- Posters are framed cards with the title underneath instead of over the artwork; `ui/Box.jsx` was replaced by the shared parts in `ui/catalogStyles.js`.
- Title details sit on a sheet that overlaps the artwork.
- Search and Account are pages (`/search`, `/account`) instead of popups.
- Filter sheets replace the A–Z, Refine, episode sort and view toggles.
- Phones get a back-button header on inner screens, without the app header or tab bar.

## Limits
- Dark only. The logo still uses its old purple and blue.
