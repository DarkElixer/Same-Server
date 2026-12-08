# v1 – Flat restyle (`1f6c98c`)

## What changed
- Design modelled on jonas.io/resources: Inter + JetBrains Mono, warm stone neutrals, 1px rules, single green accent (`#50c47c`).
- Kept the original Home hero, the glassmorphism surfaces and the aurora backdrop.
- Nav bar is a flat full-width translucent bar; bottom tab bar is flush with the screen edge.
- Search is a Base UI dialog (`ui/Search.jsx`) with a `/` shortcut. Kumo was tried and dropped (about +90 kB gzip vs +23 kB).
- Continue Watching row sits before Trending on Home.
- Active filter/sort buttons show a ✓ so state does not rely on colour alone.
- Tokens: `styles/theme.js`, shared mixins in `styles/mixins.js`.

## Not verified
Never viewed in a browser.
