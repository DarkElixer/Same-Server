import { css, keyframes } from "styled-components";

/* Everything tappable sinks to 97% quickly and settles back more slowly. */
export const press = css`
  transition:
    background-color 220ms var(--ease-out),
    color 220ms var(--ease-out),
    scale 180ms var(--ease-out);

  &:active:not(:disabled) {
    scale: 0.97;
    transition-duration: 220ms, 220ms, 100ms;
  }

  @media (prefers-reduced-motion: reduce) {
    &:active:not(:disabled) {
      scale: none;
    }
  }
`;

/* Popovers and dialogs drift in from the edge they belong to. */
export const swapIn = css`
  @media (prefers-reduced-motion: no-preference) {
    transition:
      opacity 200ms var(--ease-out),
      translate 360ms var(--ease-standard);
    &[data-starting-style],
    &[data-ending-style] {
      opacity: 0;
      translate: var(--from, 0 -0.8rem);
    }
  }
`;

export const fadeIn = css`
  @media (prefers-reduced-motion: no-preference) {
    transition: opacity 200ms var(--ease-out);
    &[data-starting-style],
    &[data-ending-style] {
      opacity: 0;
    }
  }
`;

export const raised = css`
  background: ${({ theme }) => theme.colors.surfaceRaised};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

/* Card frame: artwork sits inside a surface with its own, tighter radius. */
export const tile = css`
  ${press}
  position: relative;
  padding: 0.6rem;
  border-radius: 2.2rem;
  background: ${({ theme }) => theme.colors.surface};

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }

  /* Only the card's own link presses the card, not the buttons on top of it. */
  &:active:not(:has(> a:first-child:active)) {
    scale: none;
  }
`;

export const pill = css`
  ${press}
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  min-height: 4.4rem;
  padding: 0 1.8rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  font: 600 1.4rem/1.2 "Urbanist", sans-serif;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }
`;

export const pillOn = css`
  color: ${({ theme }) => theme.colors.onAccent};
  background: ${({ theme }) => theme.colors.accent};
  border-color: transparent;
  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
  }
`;

export const ctaButton = css`
  ${press}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  min-height: 5.2rem;
  padding: 0 2.6rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  font: 600 1.6rem/1.2 "Urbanist", sans-serif;
  color: ${({ theme }) => theme.colors.onAccent};
  background: ${({ theme }) => theme.colors.accent};
  border: none;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
  }
`;

/* Segmented control: a recessed track with one sliding brand pill. */
export const track = css`
  position: relative;
  padding: 0.4rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surfaceRaised};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

export const trackPill = css`
  position: absolute;
  left: 0;
  top: 0.4rem;
  bottom: 0.4rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.accent};
  pointer-events: none;
  transition:
    transform 340ms var(--ease-standard),
    width 340ms var(--ease-standard);

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

/* Home hero and its skeleton: an inset rounded card, edge to edge on TV. */
export const spotlightFrame = css`
  width: min(100% - 2 * var(--page-px), var(--page-max) - 2 * var(--page-px));
  margin: 1.2rem auto 0;
  border-radius: 2.6rem;

  html[data-tv] & {
    width: 100%;
    margin: 0;
    border-radius: 0;
  }
`;

/* Title pages fill the screen, leaving only the tab row below. Keep in step with Body in TitleDetails. */
export const titleHero = css`
  --title-hero: calc(100svh - 6.4rem);
  html[data-tv] & {
    --title-hero: calc(100svh - 10rem);
  }
  /* Landscape phones: give the text the room the padding would take. */
  @media (max-height: 520px) {
    padding-top: 6.4rem;
    padding-bottom: 4.2rem;
    p.summary {
      display: none;
    }
  }
`;

/* Buttons that can no longer be seen must not take taps. */
const leave = keyframes`
  90% { pointer-events: auto; }
  to { opacity: 0; pointer-events: none; }
`;

/* The hero text fades as the page scrolls. Without support it only scrolls away.
   Short or zoomed screens may need scrolling to read it, and reduced motion wants less change,
   so there each line fades only as it goes under the top bar. */
export const titleTextFade = css`
  @supports (animation-timeline: scroll()) {
    @media (min-height: 521px) and (prefers-reduced-motion: no-preference) {
      article:not(:has(:focus-visible)) {
        animation: ${leave} linear both;
        animation-timeline: scroll(root);
        animation-range: 4svh 50svh;
      }
    }
    @media (max-height: 520px), (prefers-reduced-motion: reduce) {
      article > :not(:focus-visible, :has(:focus-visible)) {
        animation: ${leave} linear both;
        animation-timeline: view(block var(--app-header-height) 0px);
        animation-range: exit-crossing 0% exit-crossing 50%;
      }
    }
  }
`;
