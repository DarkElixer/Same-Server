# OTT redesign proposal

Make the first screen answer two questions. What can I pick up now? What looks worth starting? Give returning viewers a one-tap path back into a title and keep Live TV one tap away. This is a proposal for the responsive web app and installed PWA.

## First design review

Prototype Home, a series detail page and a live channel list at 390 × 844 and 1440 × 900 using actual catalog images. Together they test discovery, decision making and fast switching. Include one long Hindi title, one portrait-only title and a channel without a logo. Approve the layouts with those cases before restyling every route.

| Home on a phone | Home on desktop |
|---|---|
| Compact brand and search header | Brand, Home, Live TV, Browse, My List and search in one top bar |
| Inset feature, roughly 340–380px tall at this size, title and actions at lower left | Wide feature with copy on the left, subject on the right, capped near half the viewport |
| Continue Watching with two landscape tiles visible | Continue Watching with four to six tiles and keyboard-accessible row arrows |
| Trending Hindi, My List, Newly Added, genre rows | Same order, wider rows and See all where a full collection exists |
| Fixed Home, Live TV, Browse, My List tabs with safe-area padding | No bottom bar |

Keep Home free of a second navigation strip. Put All, Movies and Series filters inside Browse once they cover the entire catalog. Keep the existing category browser until then. When there is no progress, move Trending Hindi up. When there is no feature artwork, shrink the feature to a text and poster row. Move the existing expiry notice into the header with a prominent warning near expiry.

## Visual system

Use the reference's phone interiors as the guide. The pastel presentation background stays outside the product.

- Start with aubergine #17121C, raised plum #271E2D, near-white #FAF6FC and secondary text #C2B6C7. Use rose #F2A4D1 with dark text for Play and Resume, and a softer berry fill for selected filters. Reserve red for live and error states with text labels.
- Keep Inter. Try 28–32px mobile feature titles, 44–56px desktop, 18–22px row headings, 16px body and 14px metadata. Allow two lines for titles. Cut secondary copy first on short screens.
- Use 16px phone gutters, 12px card gaps, 24–32px between rows, 22px feature corners and 12px item corners. Give primary actions pill shapes and at least 44px touch targets.
- Fade artwork into the page behind text. Keep full-color artwork, especially faces. Limit blur to floating controls. Keep the player canvas black. Use a visible focus ring, short fades and a reduced-motion mode.
- Update frontend/src/styles/theme.js, shared mixins and hard-coded colors in navigation, overlays and player CSS together. Check the installed app launch background, browser theme color, skeletons and error views.

## Screen decisions

| Surface | Proposed behavior |
|---|---|
| Home | Replace the viewport-height feature with one stable pick from Newly Added. Prefer usable art. Show Play or View episodes plus My List. Drop generic filler copy. No automatic rotation. |
| Browse and search | Keep category shortcuts, search and A–Z. Use 2:3 posters with titles underneath. Preserve scroll and filters on Back. Show active filters and a clear reset when empty. Keep search available from the header. |
| Movie | Add a shareable detail route keyed by stable movie ID. Show art, title, available facts, Play or Resume and My List. Keep existing playback links valid. If a direct visit cannot load reliable details, keep direct Play and defer the page. |
| Series | Reuse the series route for a detail header, Resume or first episode, season selector and episode rows. Preserve season URLs and browser Back. Show episode number, thumbnail, title and watched progress. On desktop place the episode list alongside the summary when space allows. |
| Live TV | Prioritize channel switching. Use a category rail and dense logo grid on desktop, filter chips and compact rows on mobile. Keep search, favorites and the in-player drawer. Show current programs only with schedule data. |
| My List and History | Adapt the reference's Downloads screen. Use list chips, thumbnail rows, progress and an overflow menu. Keep custom lists, replace the browser prompt with a dialog, and link History prominently. Label device-local storage clearly. |
| Player | Keep playback routes, HLS logic, resume, volume boost, Up Next and channel switching. Restyle the timeline, focus states and drawers. Hide browsing navigation during playback. |
| Loading and recovery | Match skeletons to final geometry. Give failed rows local Retry actions, missing art a readable title fallback, and unavailable playback a path back to the title or channels. |

A poster opens details when available. A distinct Play control starts playback. Continue Watching resumes directly, with a separate Info action. A live channel starts immediately. Keep Save separate from the main card link so keyboard and touch actions are unambiguous.

## Components and data

**No new UI dependency for the first release.** Keep styled-components for theme and layout, Base UI for dialogs, menus, selects and tabs, and the existing Phosphor icons through react-icons. Use native horizontal scrolling with CSS scroll snap and desktop buttons. Retain react-window for long grids and TanStack Query for requests. Consider a carousel library only if the prototype demonstrates a specific scrolling problem.

Extend CatalogCard, Image, FavoriteButton, CatalogState and existing homepage rows. Extract a shared feature header, media row, progress indicator and episode row where the layouts overlap. Use separate portrait, landscape and channel-logo treatments. Keep logo artwork contained. Avoid stretching posters into desktop banners.

Before committing to details, inspect representative movie, series, episode and channel responses. Record which fields exist on a cold deep link. Map provider records to a consistent display shape while preserving the separate catalog, episode and playback file IDs. Use saved progress for Resume. Only show year, runtime, synopsis, cast, quality, trailers and age labels when verified. Omit unsupported sections. Never infer 4K from branding.

If wide artwork is scarce, pair a sharp portrait with a dark tonal background. Prioritize the first feature image, reserve image dimensions and lazy-load lower rows. Evaluate resized image delivery after measuring network cost. Avoid downloading every page to implement new filters. Add server-side filtering if needed for complete results.

Keep offline downloads, smart downloads, cross-device sync and personalized recommendations out of the first release. Each needs a separate product and data decision.

## Delivery and acceptance

1. **Baseline and prototype.** Capture current layouts, image transfer sizes and time to first playable frame on the same device and network. Review the three representative screens above. Decide whether movie details and type filters have sufficient data.
2. **Home and shell.** Ship tokens, navigation, cards, feature and progress rows together in a preview. At 390 × 844 the first resume tile and its progress must be visible without scrolling. Verify the empty-history version too.
3. **Browse through playback.** Add search, grids, title details and episodes. Test direct URLs, refresh, Back, long lists and resumed playback. Keep existing saved links and browser storage readable.
4. **Live and library.** Finish channel browsing, My List, History and player overlays. Verify channel changes, list edits, completed episodes and Up Next.
5. **Release checks.** Test 360px phones, tablet, desktop and landscape fullscreen with touch and keyboard. Check text contrast over bright art, focus return, reduced motion, slow connections and unavailable streams. Run lint and production build, then test the installed PWA after a cache update. Compare image transfer and playback startup with baseline before rollout.

## Implementation and verification

The responsive frontend now uses the existing UI dependencies. Home, series and channel browsing served as working prototypes. The mobile and desktop screens use the same routes and data sources. The movie detail route is `/movie/:movieId?title=…`. The title helps find metadata, and a matching catalog ID is required before showing it. Direct visits can have fewer details when the first search page lacks a match. Playback links retain the previous identifiers.

- **Home and navigation** use the plum palette, a shorter feature and horizontal rows. On a 390 × 844 viewport with sample progress, Continue Watching moved from roughly 805px to 470px down the page. Both first tiles fit above the bottom bar. Empty history brings Trending Hindi up.
- **Discovery and details** retain the category browser. Cached posters decorate categories without fetching every category. Search supports movie and series filters. The full catalog lacks verified server-side type filtering, so Browse stays category-based. The season view shares episode components with direct season links. Missing stills use the series poster.
- **Library and Live TV** use device-local history and lists. The custom-list dialog replaces the browser prompt. Live categories switch between a desktop rail and a horizontal phone list. The player keeps existing HLS controls, Up Next and the channel drawer.
- **Checks** passed with `npm test` (15 tests), `npm run lint --prefix frontend`, `npm run build --prefix frontend` and `git diff --check`. Browser checks covered 360, 390, 768, 1024 and 1440px layouts, touch and keyboard actions, focus return, reduced motion, bright artwork, delayed data, missing logos, a long Hindi title, retry and unavailable playback. A 32-episode fixture covered the partial page, range selection and Back navigation.
- **Playback and install** were checked in Chrome. A real movie reached playback on both builds. Controlled HLS media covered seeking, resume, landscape fullscreen, channel switching and automatic episode advancement. An isolated Chrome profile installed the preceding build and opened the updated app in standalone mode with its new theme and service worker.
- **Performance** in a paired local production check measured about 1.27 MB of image response bodies before and 334 KB after in the initial Home sample. Playback reached a playable frame in about 3.25s before and 1.18s after. These are observations from a sequential run. The second request can benefit from warmed provider caches. Repeat on target devices before drawing performance conclusions.

Offline video, synchronized accounts, program schedules and recommendation services remain separate projects. No production deployment is part of this change.

## Layout and interaction revision

This revision supersedes the inset feature and category-first navigation above. Home uses a full-width image behind the header, crop-to-fill artwork and a five-title carousel. Swipe, thumbnail buttons and arrow keys change the active title. No automatic rotation. The Movies and Series feeds draw from Hindi collections. Browse exposes the wider catalog through language rows and a searchable genre picker. The first channel group opens directly on Live TV.

Series open on Episodes, with Details and New releases accessible as tabs. Search previews posters, and movie cards have a direct playback action. My List can switch between grid and row views. The floating mobile navigation stays clear of Continue Watching at 390 × 844, where the section now starts at about 545px. Portrait artwork will crop on wide screens and may appear soft when the provider supplies only small posters. Performance figures above describe the earlier layout.
