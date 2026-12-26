# Same Server design system

The current look, on every page. The design language was studied from the [Glowcut demo](https://demo.codeandchill.store/glowcut/sign-in) and rebuilt for a streaming product; none of its code, images or copy is used.

**In one line:** flat charcoal surfaces, one red, very round shapes, artwork framed inside cards, and a pill that slides to whatever is active.

Code: tokens in `frontend/src/styles/theme.js` (also published as CSS variables), recipes in `styles/mixins.js`, card parts in `ui/catalogStyles.js`, entrance motion in `styles/contentReveal.css`. Never write a hex value in a component; add or reuse a token.

## Color

| Token | CSS variable | Value | Use |
|---|---|---|---|
| `background` | `--bg` | `#0f0f11` | Page, sheets |
| `surface` | `--surface` | `#19191c` | Cards, chips, fields, round buttons |
| `surfaceRaised` | `--surface-raised` | `#232327` | Tracks, tab bar, hover, skeletons |
| `border` | `--line` | `#2d2d32` | 1px outline on chips and tracks |
| `text` | `--ink` | `#f3f2f0` | Text; also the toast background |
| `muted` | `--muted` | `#a1a1a9` | Meta text, inactive tabs |
| `accent` | `--brand` | `#d33a2f` | Active pill, primary button, progress, rank |
| `accentHover` | `--brand-press` | `#b5302a` | Hover on brand fills |
| `onAccent` | `--on-brand` | `#ffffff` | Text on brand (4.75:1) |
| `tint` | `--tint` | `#3a1d1a` | Badges, selected rows, category icons |
| `accentSoft` | `--on-tint` | `#ffb3a9` | Links, text on tint, focus ring |
| `gold` | `--gold` | `#ebb34f` | Ratings only |
| `overlay` | `--scrim` | `rgba(20,20,22,.62)` | Round controls on top of artwork |

Brand red is a fill, not a text color: as text on the page it only reaches about 4:1. Use `accentSoft`. The app is dark only.

## Type

Urbanist: 500 body, 600 controls, 700 headings and titles. Tabular numbers everywhere. Page heading 28–42px, section heading 20–24px, card title 14–15px, meta 12.5px. Large headings are tightened by 0.02em.

## Shape and spacing

Radius: 10, 14, 20, 26, full pill. A framed card is 22 outside, 6 padding, 16 inside. Hero and sheets use 26. Spacing steps are 4, 8, 12, 16, 20, 24, 32. No shadows, except on things that float: tab bar, popovers, toast. Touch targets are at least 44px, even when the visible disc is 34px.

## Motion

| Name | What it does | Timing |
|---|---|---|
| Press | Scales to 0.97 | 100ms in, 180ms out, `--ease-out` |
| Rise | Fades in from 8px below | 460ms `--ease-out`; rail cards 60 + 55·i ms, capped at the 8th |
| Slide | Active pill moves under the new tab | 340ms `--ease-standard` |
| Swap in | Popovers and dialogs drift from their edge | 360ms `--ease-standard` |
| Sheet | Bottom sheet up, then down | 420ms `--ease-standard`, 240ms `--ease-sheet` |
| Toast | Rises in | 380ms `--ease-out` |
| Pulse | Skeleton opacity 1 to 0.45 | 700ms each way |
| Image | Fades in once loaded | 220ms linear |

Every one stops under `prefers-reduced-motion`. TV skips the staggered rail because TV browsers drop frames. Animate `scale` for press, not `transform`, so it cannot fight a position.

## Components

| Component | Rule | Where |
|---|---|---|
| Tab bar (phone) | Floating pill; the active tab widens to half the bar and shows its label | `ui/TabBar.jsx` |
| Top nav | Track with sliding pill; search is a field from 1020px, an icon below | `ui/AppLayout.jsx` |
| Segmented control | 2–4 exclusive views | `ui/Segmented.jsx`; title tabs reuse its look |
| Chip | Filters and lists that scroll; `pill`, active `pillOn` | Filters, channel groups |
| Primary button | One per view, 52px brand pill; `ctaButton` | Play, save |
| Poster card | `PosterCard` > `PosterLink` > `Art` + title | Rails, grids |
| Media row | Surface row with a 16px-radius thumbnail | My List, History, episodes |
| Category row | Surface row, tinted icon circle, chevron | Genre and channel pickers |
| Sheet | Filters, confirmations, small forms: bottom sheet on phones, centered dialog elsewhere | `ui/Sheet.jsx` |
| Inner screen header | Round back button, title, one action on the right. On phones it replaces the app header and tab bar | `ui/ScreenHeader.jsx` |
| Search field | Pill; the magnifier folds away once there is text, and a clear button appears | `ui/SearchField.jsx` |
| Filters | Round button beside the search field, with a red dot when active. Opens a sheet of chips with Reset and Show results | `features/live/FilterDock.jsx` |
| Empty state | Tinted icon circle, title, one line, one red button | `ui/CatalogState.jsx` |
| Toast | Inverted: light pill, dark text, optional Undo | `Toast` in `ui/Connection.jsx` |

## Logo

A white play mark cut into three server racks on an `accent` tile. `frontend/public/logo.svg` is the master; every icon in `frontend/public` is exported from it. At 16px the cuts are dropped, and maskable and Apple icons use a square tile because the system rounds them. In the app the logo stands alone, with no name beside it. When the logo changes, raise `?v=` on the icon links in `manifest.webmanifest` and `index.html`; phones keep the old icon while the address is the same.

## Interaction rules

- Search is a page, not a popup. Results appear as you type, the address keeps the search, and recent searches are chips.
- Changes in a filter sheet apply at once; closing it only reveals the results.
- Removing one thing is instant and offers Undo. Clearing everything asks first, in a sheet. Never use the browser's own dialogs.
- A title page's hero fills the screen on every device, leaving only the tab row (Episodes, Details, More like this) at the bottom. The height is `titleHero` in `styles/mixins.js`, shared with the loading skeleton.
- Scrolling a title page leaves the artwork pinned while the sheet slides up over it and the hero text fades. With reduced motion, the artwork scrolls normally; there and on short screens each line fades only as it goes under the top bar. The sheet slides over the clear top bar too, then its tab row docks at the top. Scrolling up brings the bar back, solid, above the tabs. On phones the docked tabs sit beside the back button. TVs do not dock.
- On upright phones and tablets a title page shows the poster at its own 2:3 shape, fading into the background behind the text. The wide picture is only for wide screens.
- Back returns to where the viewer came from; opened directly, it goes to the parent page.

## Where each reference page went

| Reference page | Our page |
|---|---|
| Home: inset hero, card rails | Home |
| Explore and search | Browse, genre grids, the search page |
| Salon detail: photo with a sheet pulled over it | Movie and series details |
| Bookings and saved | My List, History, Continue Watching |
| Profile | Account page, genre and channel lists |
| Nearby sheet, filters | Every phone sheet and menu |
| Onboarding and sign-in artwork fades | Hero and detail artwork |

Sign-in, booking, chat and payment screens have no counterpart here, so they were not built.

## TV

`navigation/tv.css` keeps the sidebar and full-bleed hero with the same tokens. Focus is a white ring, so it is never confused with the red active state.
