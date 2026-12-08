import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
*,
*::before,
*::after {
    margin: 0;
    padding: 0;
    box-sizing: inherit;
}
button{
    font-family: "Inter", sans-serif;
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
    color-scheme: dark;
}
body {
    font-family: "Inter", sans-serif;
    letter-spacing: -0.01em;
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
    background: ${({ theme }) => theme.colors.accentSoft};
    color: ${({ theme }) => theme.colors.textOnLight};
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
  --c:no-repeat linear-gradient(${({ theme }) => theme.colors.loaderGradient} 0 0);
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
