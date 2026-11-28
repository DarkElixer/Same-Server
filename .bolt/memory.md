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
- Homepage structure: edge-to-edge cinematic hero with featured messaging and metadata; content rows below with larger poster cards.
- Cards: larger poster proportions, subtle lift on hover.
- Section headings and row spacing: intentional, clearer hierarchy; horizontal scrolling within rows.
- Responsive behavior for smaller screens.
- Navigation: moving highlight rail for active/switch state; gentle lift on hover and keyboard focus.
- Motion: always paired with `prefers-reduced-motion` fallbacks that disable movement; layout-stable animations only.

## Decisions, constraints & rationale

- Homepage category rows filtered to names containing "Hindi"; featured content, Continue Watching, My List, and "Newly Added" rows remain language-agnostic.
- Filtering logic selects matching categories before applying row limit (previously took first five non-"All" categories without language check).
- Replaced compact hero + repeated glassy rows with cinematic hero + larger posters to reduce "AI-generated" feel and improve visual rhythm.
- Red accent used sparingly; dark cinematic base dominates.
- Accessibility remains a hard constraint: reduced-motion and keyboard focus must be supported.
- Enhance existing structures rather than breaking markup; keep links untouched.
- App builds via an existing build step; dependency warnings are pre-existing and non-blocking, treated as out of scope.
- Workflow: inspect markup/styling first, enhance target area, verify build succeeds.

## Open questions & assumptions

- Build tooling and framework still unspecified; assumed stable enough that styling/logic changes don’t affect it.
- Dependency warnings’ severity/packages unknown; flagged but not addressed.
- Specific content catalog, genres, and metadata source not yet established; category names may include language labels (e.g., "Hindi").
- Whether Hindi-only filtering applies to other routes or is homepage-only is undecided.
- Whether multi-language filtering or a language toggle is needed is unknown.