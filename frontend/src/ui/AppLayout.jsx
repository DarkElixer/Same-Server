import { Notices } from "./Connection";
import { useEffect, useState } from "react";
import TvNavigation from "./TvNavigation";
import { setTv } from "../navigation/tvMode";
import Expiry from "./Expiry";
import { NavLink, Outlet, ScrollRestoration, useLocation, useNavigation, useNavigationType } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import Search from "./Search";
import TabBar from "./TabBar";
import useSlidingPill from "./useSlidingPill";

const Header = styled.header`
  position: sticky;
  top: 0;
  padding-top: env(safe-area-inset-top, 0px);
  z-index: 1500;
  background: rgba(23, 18, 28, 0.93);
  box-shadow: inset 0 -1px ${({ theme }) => theme.colors.border};
  backdrop-filter: blur(16px) saturate(140%);
  -webkit-backdrop-filter: blur(16px) saturate(140%);

  ${({ $overlay }) =>
    $overlay &&
    `
    background:linear-gradient(#0c0814db,transparent);
    box-shadow:none;
    backdrop-filter:none;
    -webkit-backdrop-filter:none;
  `}
`;

const HeaderInner = styled.div`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  min-height: var(--app-header-height);
  max-width: var(--page-max);
  margin-inline: auto;
  padding-inline: var(--page-px);
  gap: 1rem;

  > :last-child {
    justify-self: end;
  }

  @media (max-width: 768px) {
    display: flex;
    justify-content: space-between;
  }
`;

const Tools = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;

  > button {
    position: relative;
    display: grid;
    place-items: center;
    width: 4.4rem;
    height: 4.4rem;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: white;
    cursor: pointer;
    font-size: 2.4rem;
    filter: drop-shadow(0 1px 3px #10091699);
  }

  > button:hover,
  > button[aria-expanded="true"] {
    background: rgba(28, 17, 33, 0.65);
    color: ${({ theme }) => theme.colors.accentSoft};
  }
`;

const Brand = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  min-height: 4.4rem;
  gap: 0.9rem;
  font:
    700 1.7rem/1 "Inter",
    sans-serif;
  white-space: nowrap;

  img {
    width: 3.6rem;
    height: 3.6rem;
    border-radius: 25%;
  }

  @media (max-width: 380px) {
    gap: 0.5rem;
    font-size: 1.5rem;
    img {
      width: 3rem;
      height: 3rem;
    }
  }
`;

const Nav = styled.nav`
  position: relative;
  display: flex;
  align-items: center;
  gap: clamp(0.2rem, 1vw, 0.6rem);
  align-self: stretch;
  justify-self: start;
  margin-left: clamp(1rem, 4vw, 6rem);

  @media (max-width: 768px) {
    display: none;
  }
`;

/* One pill slides between items: it follows hover/focus and rests on the active route. */
const Pill = styled.span`
  position: absolute;
  top: 50%;
  left: 0;
  height: 3.6rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surfaceRaised};
  pointer-events: none;
  opacity: 0;
  transform: translate(var(--x, 0), -50%);
  width: var(--w, 0);

  &[data-ready="true"] {
    opacity: 1;
    transition:
      transform 380ms cubic-bezier(0.16, 1, 0.3, 1),
      width 380ms cubic-bezier(0.16, 1, 0.3, 1),
      opacity 200ms ease-out;
  }

  &[data-hidden="true"] {
    opacity: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none !important;
  }
`;

const NavItem = styled(NavLink)`
  position: relative;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  display: grid;
  place-items: center;
  padding: 1.4rem clamp(0.7rem, 1vw, 1.6rem);
  font-size: 1.4rem;
  font-weight: 500;
  white-space: nowrap;
  color: #eee5f0;
  transition: color 200ms ease-out;

  &:hover,
  &:focus-visible,
  &.active {
    color: ${({ theme }) => theme.colors.text};
  }

  &:focus-visible {
    outline-offset: -2px;
    border-radius: ${({ theme }) => theme.radii.pill};
  }
`;

const SkipLink = styled.a`
  position: fixed;
  top: 0.8rem;
  left: var(--page-px);
  z-index: 2100;
  padding: 1.2rem 1.6rem;
  background: ${({ theme }) => theme.colors.background};
  border-radius: 0.8rem;
  transform: translateY(-200%);

  &:focus {
    transform: none;
  }
`;

const enter = keyframes`
  from { opacity: 0.55; transform: translateY(var(--page-offset, 0.8rem)); }
  to { opacity: 1; transform: none; }
`;

const Page = styled.div`
  [data-action="POP"] > & { --page-offset: -0.8rem; }
  animation: ${enter} 320ms cubic-bezier(0.16, 1, 0.3, 1);

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const PageArea = styled.main`
  min-height: calc(100dvh - var(--app-header-height));

  @media (max-width: 768px) {
    padding-bottom: calc(8.8rem + env(safe-area-inset-bottom, 0px));
  }
`;

function AppLayout() {
  const [tv, setLayout] = useState(() => document.documentElement.hasAttribute("data-tv"));
  function toggleLayout() {
    setTv(!tv);
    setLayout(!tv);
  }
  const navigation = useNavigation();
  const loading = navigation.state === "loading";
  const { pathname, key } = useLocation();
  const action = useNavigationType();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const immersive = pathname === "/" || pathname.startsWith("/series/") || pathname.startsWith("/movie/");
  const { navRef, pillRef, pillProps, navProps } = useSlidingPill();

  return (
    <>
      <Notices />
      <SkipLink href="#main-content">Skip to content</SkipLink>
      {tv ? (
        <TvNavigation toggleLayout={toggleLayout} />
      ) : (
        <Header $overlay={immersive && !scrolled}>
          <HeaderInner>
            <Brand to="/" aria-label="Same Server home">
              <img src="/icons/icon-192.webp" width="36" height="36" alt="" />
              Same Server
            </Brand>
            <Nav ref={navRef} aria-label="Primary navigation" {...navProps}>
              <Pill ref={pillRef} {...pillProps} />
              <NavItem viewTransition to="/" end>
                Home
              </NavItem>
              <NavItem viewTransition to="/live/categories">Live TV</NavItem>
              <NavItem viewTransition to="/vod/categories">Browse</NavItem>
              <NavItem viewTransition to="/my-list">My List</NavItem>
            </Nav>
            <Tools>
              <Search />
              <Expiry toggleLayout={toggleLayout} />
            </Tools>
          </HeaderInner>
        </Header>
      )}
      <PageArea id="main-content" data-entry={key} data-action={action} tabIndex={-1} aria-busy={loading}>
        <Page key={pathname.startsWith("/series/") ? pathname.split("/")[2] : pathname}>
          <Outlet />
        </Page>
      </PageArea>
      {!tv && <TabBar />}
      <ScrollRestoration />
    </>
  );
}

export default AppLayout;
