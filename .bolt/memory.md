# Project memory

## Product intent & audience

- Web application with a top-level navigation bar containing switchable tabs/links.
- Audience not yet specified; current focus is interaction polish and accessibility.

## Brand personality & voice

- Technical, restrained tone: enhancements described as "subtle" and "gentle" rather than flashy.

## Visual design & UX direction

- Primary navigation is defined in a single location; prefer editing it there.
- Navigation tabs use a moving highlight rail for active/switch state.
- Hover and keyboard focus produce a gentle lift on the tab/nav element.
- Always pair motion with `prefers-reduced-motion` fallbacks that disable movement.
- Layout-stable animations: enhance feel without altering surrounding layout or link markup.

## Decisions, constraints & rationale

- Enhance existing navigation rather than restructuring it; keep links untouched.
- Accessibility is a hard constraint: reduced-motion and keyboard focus must be supported.
- App builds via an existing build step; dependency warnings are pre-existing and non-blocking, treated as out of scope for feature changes.
- Workflow: inspect markup/styling first, enhance only target area, then verify build succeeds.

## Open questions & assumptions

- Build tooling and framework unspecified; assumed stable enough that animation changes don’t affect it.
- Dependency warnings’ severity/packages unknown; flagged but not addressed.
- Audience and broader product goals not yet established.