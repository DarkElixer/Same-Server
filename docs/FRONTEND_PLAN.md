# Same-Server frontend redesign plan

Make it easier to resume a title, find a movie or series, and tune into live TV. Use Cloudflare’s clear action hierarchy and quiet catalog layout. Use Mesh as a reference for the cinematic hero, compact translucent navigation, and clear filter selection. Give Same-Server its own look with deep ink surfaces, a violet accent, and artwork from the featured title. [Cloudflare homepage](https://www.cloudflare.com/) · [Mesh homepage](https://me.sh/)

Cloudflare uses Astro for its public site and describes Kumo as a source of shared design patterns. Cloudflare TV confirms that it uses Kumo components directly. Same-Server will pilot Kumo with its existing React, Vite, and styled-components setup. [Cloudflare homepage](https://www.cloudflare.com/) · [Cloudflare on Kumo](https://blog.cloudflare.com/cloudflare-blog-uses-emdash/) · [Cloudflare TV stack](https://cloudflare.tv/about) · [Kumo installation](https://kumo-ui.com/installation/)

## Full-site scope

The revamp covers every browser route, the desktop and mobile app shell, shared components and recovery states, and the installed app. Use the current routes and API contracts as the foundation. Support existing saved items and watch progress through the redesigned UI. [Route definitions](frontend/src/App.jsx) · [Saved items](frontend/src/util/favorites.js) · [Watch progress](frontend/src/util/continueWatching.js)

| Surface | Routes or entry points | Phase |
| --- | --- | --- |
| Search overlay | Search button and desktop `/` shortcut within the app shell | 1 |
| Home and navigation | `/`, desktop header, mobile tabs | 2 |
| Live TV discovery | `/live/categories`, `/live/categories/:categoryId` | 3 |
| Movies & Series discovery | `/vod/categories`, `/vod/categories/:categoryId` | 3 |
| Search results | `/search` with `q` and title-type filters | 3 |
| My List | `/my-list` and save or remove controls across the app | 3 |
| Series browsing | `/series/:seriesName`, `/series/:seriesName/:seasonNo` | 4 |
| Playback | `/live/play/:channelname`, `/movie/play/:movieName`, `/series/:seriesName/:seasonNo/play/:episodeNo` | 4 |
| Recovery and installed app | `*`, route errors, stream unavailable, offline shell, installed launch and update | 5 |

## Phase 0 — Baseline and design

- Record the current routes and key journeys on desktop and mobile. Capture the catalog, search, series browsing, player, and recovery states with representative data. Record the production build’s JavaScript and CSS sizes, Home requests, and first Search open. Measure the service-worker precache separately from requests required to render Home.
- Mock up three Home states with representative catalog data. Cover a returning viewer with progress, a first-time viewer, and a featured title with missing artwork. Define typography, spacing, breakpoints, surfaces, icon treatment, focus styles, and motion in the existing theme. Apply those decisions to a representative catalog grid, episode list, player overlay, and recovery state before expanding the design.
- Check repository impact for each component before editing it. Group future code changes by phase so each can be reviewed and reverted independently.

**Ready when** the desktop and mobile mockups cover all three Home states, the other screen types have a visual reference, and the baseline records the route and state checklist. [Current theme](frontend/src/styles/theme.js) · [Home](frontend/src/features/homepage/Home.jsx)

## Phase 1 — Pilot Kumo in search

- Confirm package compatibility with the current React and Vite versions. Use granular component imports and Kumo’s standalone CSS. Map the pilot’s colors, borders, and focus treatments to Same-Server’s theme. Check that its styles and portaled overlay work with the sticky header and mobile tab bar.
- Use Kumo’s dialog and input for the existing Search trigger. Preserve debounced suggestions, movie and series links, and submission to `/search?q=…`. Place focus in the query input on open and restore it to the trigger on close.
- Test keyboard and touch interaction, fast typing, empty and slow results, reopening from the results page, and navigation from a suggestion. Measure the added JavaScript and CSS against Phase 0.

**Ready when** search works with keyboard and touch, the visual review confirms the styles work across the shell, and the measured bundle cost is acceptable before adopting more components. [Search](frontend/src/ui/Search.jsx) · [Frontend dependencies](frontend/package.json)

### Pilot results

The pilot uses Kumo's `Dialog` and `Input`, plus the required `@phosphor-icons/react` peer dependency. Kumo handles focus and dismissal. The implementation preserves suggestions, movie and series links, submission to `/search?q=…`, and query prefilling on the results page. Desktop keyboard and mobile touch checks remain part of the pilot review.

| Initial asset | Before | After | Gzip increase |
| --- | ---: | ---: | ---: |
| Main JavaScript | 416.8 kB (131 kB gzip) | 604.6 kB (198 kB gzip) | 67 kB |
| Main CSS | 0 kB | 150.7 kB (23.5 kB gzip) | 23.5 kB |

The entry HTML loads both assets, adding about **90.5 kB gzip** before anyone opens Search. Search already uses granular imports for the two Kumo components, and its standalone stylesheet accounts for nearly all the new CSS by size.

### Mesh reference for Search

Mesh documents `/` for Search and `⌘K` or `Ctrl+K` for its broader Command Bar. The public homepage ships Next.js/Turbopack assets and component-scoped styles. The library behind Search in the signed-in app remains unverified. Use the documented Search shortcut and interaction as the reference for this phase. [Mesh keyboard shortcuts](https://library.me.sh/knowledge-base/navigation/#keyboard-shortcuts) · [Mesh homepage](https://me.sh/)

| Piece | Same-Server pilot |
| --- | --- |
| Search trigger | Keep the visible header button for keyboard and touch. Add `/` on desktop when focus is outside editable fields. |
| Search panel | Compare the current Kumo `Dialog` and `Input` loaded on demand with Base UI `Dialog` styled using the existing theme. In both builds, focus the search field on open and restore focus on dismissal. |
| Suggestions | Keep the existing debounced server results and movie and series destinations. Evaluate Base UI `Autocomplete` if adding arrow-key selection. Preserve free-text submission to `/search?q=…` and query prefilling. |

Compare both builds against the current pilot. Record the gzip bytes loaded on Home, on the first Search open, and by service-worker precaching. Then check shortcut handling, keyboard focus, dismissal, and mobile touch. Use those results before adding Kumo to another screen. Phase 2 can proceed using the existing components while this comparison is pending. [Base UI Dialog](https://base-ui.com/react/components/dialog) · [Base UI Autocomplete](https://base-ui.com/react/components/autocomplete)

## Phase 2 — Redesign Home and navigation

- Group Home, Live TV, Movies & Series, and My List in a compact translucent desktop nav. Keep Search visible as a separate control. On mobile, use the existing tab bar and check that it clears content and device safe areas. Implement the shell with the existing styled-components theme.
- Apply the typography, layout widths, surfaces, buttons, icons, and focus rings from Phase 0 to the shell and shared primitives. Cover current-page navigation states, the skip link, focus after navigation, and scroll restoration when returning from a title or channel.
- Frame the featured title with catalog artwork, a dark scrim for readable text, and a restrained violet accent. Show **Watch now** for a playable movie, **View series** for a series, or **Browse titles** when a featured item is unavailable. Give this action visual priority. Use a branded static fallback for missing artwork. Keep account expiry visible when applicable and retain the existing save action.
- Use CSS for subtle transitions and honor reduced-motion preferences. Verify that the artwork and primary action are readable on first render, including on a phone with slow image loading.
- Place **Continue Watching** immediately below the hero when progress exists. Surface Live TV and Movies & Series near the top, then use Trending Hindi, Newly Added, and saved items to support discovery.

**Ready when** the first-time, returning, and missing-artwork states work at phone and desktop widths, with a readable primary action and keyboard-accessible navigation. Resume, save, browse, and live navigation should all lead to their existing routes. [App shell](frontend/src/ui/AppLayout.jsx) · [Mobile tabs](frontend/src/ui/TabBar.jsx) · [Home](frontend/src/features/homepage/Home.jsx)

## Phase 3 — Extend to Live TV and the catalog

- Give Live TV, Movies & Series, Search Results, and My List consistent page headings, filter placement, card spacing, and loading, empty, and retry states.
- Give Live TV category browsing and Movies & Series genre browsing clear entry points. Make the active category or genre easy to identify on the next screen, with a way back to its parent list. Keep infinite scrolling and virtualized views usable while pages load and after a page retry.
- Apply Mesh’s visible selection treatment to Live TV. Make the active filter or A–Z sort obvious without relying on color alone, and update channel results in place. Verify filtering finds channels beyond the first page and that sorting, pagination, and navigation back to the list still work. Use the Phase 1 bundle and interaction checks to decide whether the dock should use Kumo.
- Use channel logos in compact tiles and keep poster cards image-led. Add clear missing-artwork states and maintain keyboard focus and separate save actions on cards.
- Give results a clear query and title-type selector, with distinct views for no query, no matches, and request errors. In My List, refine All, Channels, Movies, and Series navigation and empty states. Verify that saving or removing a title updates My List, the Home preview, and the originating card, and persists across a reload.

**Ready when** viewers can find and open items across both catalogs and Search, save and remove titles, and recover from slow or failed loads on desktop and mobile. [Live channels](frontend/src/features/live/LiveChannels.jsx) · [Movies & Series](frontend/src/features/vod/VodCategories.jsx) · [Search results](frontend/src/features/SearchBar/SearchedItemBox.jsx) · [My List](frontend/src/features/mylist/MyList.jsx)

## Phase 4 — Series browsing and playback

- Redesign the season and episode views with series context, consistent episode numbering, visible sort state, and a clear play action. Cover season-to-episode navigation, pagination, deep links, and returning from playback to the season.
- Carry the same typography, contrast, and focus treatment into the player title, back action, buffering and error messages, and control bar. On supported browsers and streams, verify play and pause, seeking and skip controls, volume and boost, video quality, picture-in-picture, and fullscreen. Keep live controls appropriate for a live stream and make the touch controls easy to discover and operate.
- For movies and episodes, verify that existing progress resumes, updated progress appears on Home, and completing playback clears the resume entry. For series, redesign the episode rail and Up Next prompt. Verify selecting another episode, playing the next one, canceling autoplay, and reaching the last available episode.
- For live channels, polish channel entry, buffering, reconnect, and return to Live TV. The existing `ChannelDrawer` is a standalone component. Plan its integration around available sibling-channel data and provide a browse link for direct player entries without category context. Keep the player’s arrow-key volume behavior available.

**Ready when** live, movie, and episode playback each pass through their normal entry points and direct links, and the season-to-episode-to-next-episode flow works with keyboard and touch. [Season list](frontend/src/features/series/SeriesSeasonsList.jsx) · [Episode list](frontend/src/features/series/SeriesSeasonEpisodesList.jsx) · [Series player](frontend/src/features/series/SeriesPlayer.jsx) · [Shared player](frontend/src/features/player/HlsPlayer.jsx) · [Channel drawer](frontend/src/features/live/ChannelDrawer.jsx)

## Phase 5 — Recovery, installed app, and release

- Unify loading skeletons, empty states, missing artwork, and inline retry across the redesigned routes. Give the not-found and route error screens clear ways back to Home. Give stream failures retry and a link back to the relevant catalog or season. Verify recovery from a failed initial request, a failed next page, and a dropped stream.
- Align the browser title, favicon, touch and install icons, and manifest colors with the new design. Verify mobile safe areas, standalone launch, offline shell behavior, and service-worker updates. Keep precaching focused on shell assets and verify catalog and stream requests reach the network. [App entry HTML](frontend/index.html) · [PWA configuration](frontend/vite.config.js)
- Run frontend lint and the production build. Check responsive layout, visible focus, touch targets, contrast, reduced motion, and accessible labels and status messages. Test keyboard-only journeys and run a screen-reader check on search, navigation, and playback controls. Exercise desktop Chromium and Safari and touch playback on phone-sized screens, with controls gated by platform support.
- Compare Home and Search bytes and requests with Phase 0 and the Phase 1 pilot. Prioritize featured artwork and defer offscreen poster loads. Check that shell or service-worker requests avoid delays to Home content and playback startup. Record the measured results and any agreed exceptions before release.

**Ready when** each route in the scope table passes its visual and functional checks, and the following journeys pass on desktop and mobile with representative data and known-good streams.

| Journey | Verify |
| --- | --- |
| First visit and return | Browse from Home, play a movie, exit mid-title, then resume from Continue Watching after reloading. |
| Search and save | Open Search with the button and keyboard shortcut, follow a suggestion, submit a free-text query, filter results, then save and remove a title in My List. |
| Live TV | Open a category, filter and sort channels, start playback, change channel where sibling data is available, then recover from a dropped stream. |
| Series | Enter a series, select a season and episode, resume from a saved position, and test both playing and canceling Up Next. |
| Recovery and installation | Open a missing URL, retry a failed catalog request, recover from an unavailable stream, and verify installed launch, offline shell, and update behavior. |

Record completion by route and phase, including outstanding issues and their release impact. [Route error](frontend/src/ui/Error.jsx) · [Not found](frontend/src/ui/NotFound.jsx) · [Stream unavailable](frontend/src/ui/PlaybackUnavailable.jsx)
