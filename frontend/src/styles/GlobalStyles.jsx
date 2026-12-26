import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
*,
*::before,
*::after {
    margin: 0;
    padding: 0;
    box-sizing: inherit;
}
button, input, select, textarea {
    font-family: inherit;
}
button {
    transition: scale 180ms var(--ease-out);
}
button:active:not(:disabled) {
    scale: 0.97;
}
@media (prefers-reduced-motion: reduce) {
    button:active:not(:disabled) { scale: none; }
}
h1, h2, h3 {
    text-wrap: balance;
}
p {
    text-wrap: pretty;
}
html {
    box-sizing: border-box;
    font-size: 62.5%; /* 10px */
    line-height: 1;
    --page-px: clamp(1.6rem, 4vw, 6rem);
    --page-max: 156rem;
    --app-header-height: 6.4rem;
    scroll-padding-top: calc(var(--app-header-height) + env(safe-area-inset-top, 0px) + 1rem);
    /* Title pages dock their tab row under the bar. */
    &:not([data-tv]):has([data-sheet]) {
        scroll-padding-top: calc(var(--app-header-height) + env(safe-area-inset-top, 0px) + 8rem);
    }
    color-scheme: dark;
    accent-color: ${({ theme }) => theme.colors.accent};
    scrollbar-color: ${({ theme }) => theme.colors.border} transparent;
    --bg: ${({ theme }) => theme.colors.background};
    --surface: ${({ theme }) => theme.colors.surface};
    --surface-raised: ${({ theme }) => theme.colors.surfaceRaised};
    --line: ${({ theme }) => theme.colors.border};
    --ink: ${({ theme }) => theme.colors.text};
    --muted: ${({ theme }) => theme.colors.muted};
    --brand: ${({ theme }) => theme.colors.accent};
    --brand-press: ${({ theme }) => theme.colors.accentHover};
    --on-brand: ${({ theme }) => theme.colors.onAccent};
    --tint: ${({ theme }) => theme.colors.tint};
    --on-tint: ${({ theme }) => theme.colors.accentSoft};
    --gold: ${({ theme }) => theme.colors.gold};
    --scrim: ${({ theme }) => theme.colors.overlay};
    --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
    --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
    --ease-standard: cubic-bezier(0.2, 0, 0, 1);
    --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);
}
body {
    font-family: "Urbanist", sans-serif;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    background-color: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
    position: relative;
}
:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accentSoft};
    outline-offset: 2px;
}
.player{
    place-content: center;
    height: 100vh;
}

a {
 text-decoration: none;
 color: inherit;
}

.header {
    max-width: var(--page-max);
    width: 100%;
    margin-inline: auto;
    padding: clamp(1.2rem, 2.5vw, 2.8rem) var(--page-px) 0;
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
}

.top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1.2rem;
    overflow-wrap: anywhere;
}

::selection {
    background: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.onAccent};
}

@media (max-width: 768px) {
    html {
        --app-header-height: 5.8rem;
        scroll-padding-bottom: calc(8.8rem + env(safe-area-inset-bottom, 0px));
    }
}

.loader {
  width: 40px;
  height: 40px;
  position: relative;
  --c:no-repeat linear-gradient(${({ theme }) => theme.colors.accent} 0 0);
  background:
    var(--c) center/100% 10px,
    var(--c) center/10px 100%;
}
.loader:before {
  content:'';
  position: absolute;
  inset: 0;
  background:
    var(--c) 0    0,
    var(--c) 100% 0,
    var(--c) 0    100%,
    var(--c) 100% 100%;
  background-size: 15.5px 15.5px;
  animation: l16 1.5s infinite cubic-bezier(0.3,1,0,1);
}
@media (prefers-reduced-motion: reduce) {
  .loader:before { animation: none; }
}
@keyframes l16 {
   33%  {inset:-10px;transform: rotate(0deg)}
   66%  {inset:-10px;transform: rotate(90deg)}
   100% {inset:0    ;transform: rotate(90deg)}
}
`;

export default GlobalStyles;
