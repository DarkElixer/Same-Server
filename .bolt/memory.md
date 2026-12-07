# Project memory

## Product intent & audience

- Streaming/media web application with a Netflix-inspired homepage experience.
- Audience: end-users browsing featured content and content rows.
- Core surfaces: cinematic full-width hero, horizontally scrolling content rows, poster cards.
- Homepage now scoped to Hindi-labeled categories only.

## Brand personality & voice

- Technical, restrained tone: enhancements described as "subtle" and "gentle."
- Cinematic and polished: aims for a premium streaming-service feel rather than template/generic UI.

## Visual design & UX direction

- Color direction: black, white, and red accent (Netflix-inspired).
- Homepage structure: edge-to-edge cinematic hero; content rows below with larger poster cards.
- Cards: larger poster proportions, subtle lift on hover.
- Section headings and row spacing: intentional hierarchy; horizontal scrolling within rows.
- Top 10 row: Netflix-style oversized outlined ranking numbers placed beside each poster (not overlaid on artwork); numbers and poster lift together on hover.
- Number sizing adapts for mobile screens; titles remain readable over poster artwork.
- Navigation: moving highlight rail for active/switch state; gentle lift on hover and keyboard focus.
- Header: transparent modern glass surface — translucent backdrop with blur and saturation, rounded shape, subtle inner highlight, softer border and shadow, gentle hover response; responsive spacing on mobile.
- Motion: always paired with `prefers-reduced-motion` fallbacks that disable movement; layout-stable animations only.

## Decisions, constraints & rationale

- Homepage category rows filtered to names containing "Hindi"; featured content, Continue Watching, My List, and "Newly Added" rows remain language-agnostic.
- Filtering logic selects matching categories before applying row limit.
- Replaced compact hero + repeated glassy rows with cinematic hero + larger posters to reduce "AI-generated" feel and improve visual rhythm.
- Top 10 numbering uses large outlined numbers beside posters rather than small labels over artwork to match recognizable streaming pattern.
- Save-to-list buttons continue to function within Top 10 cards.
- Header updated to clean modern glass effect (translucent, blurred, rounded, softer borders) while leaving logo, navigation links, and search control untouched.
- Red accent used sparingly; dark cinematic base dominates.
- Accessibility: reduced-motion and keyboard focus must be supported.
- Enhance existing structures rather than breaking markup; keep links untouched.
- App builds via an existing build step; dependency warnings are pre-existing and non-blocking, treated as out of scope.
- Workflow: inspect markup/styling first, enhance target area, verify build succeeds.

## Open questions & assumptions

- Build tooling and framework still unspecified; assumed stable enough that styling/logic changes don’t affect it.
- Dependency warnings’ severity/packages unknown; flagged but not addressed.
- Specific content catalog, genres, and metadata source not yet established; category names may include language labels (e.g., "Hindi").
- Whether Hindi-only filtering applies to other routes or is homepage-only is undecided.
- Whether multi-language filtering or a language toggle is needed is unknown.
- Whether Top 10 numbering should apply beyond the Hindi trending row (other rows/routes) is undecided.
- Whether the glass header treatment should apply consistently to other surfaces/routes is undecided.