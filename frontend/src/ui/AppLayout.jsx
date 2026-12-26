import { Notices } from "./Connection";
import { useEffect, useState } from "react";
import TvNavigation from "./TvNavigation";
import { setTv } from "../navigation/tvMode";
import Expiry from "./Expiry";
import { NavLink, Outlet, ScrollRestoration, useLocation, useNavigation, useNavigationType } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import Search from "./Search";
import TabBar from "./TabBar";
import { BackButton } from "./ScreenHeader";
import useSlidingPill from "./useSlidingPill";
import { press, track, trackPill } from "../styles/mixins";

const Header = styled.header`
  position: sticky;
  top: 0;
  padding-top: env(safe-area-inset-top, 0px);
  z-index: 1500;
  background: ${({ theme }) => theme.colors.background};
  transition: background-color 220ms linear;

  ${({ $overlay }) => $overlay && "background: transparent;"}

  /* Inner screens bring their own back button. Titles keep the space, since artwork sits under it. */
  @media (max-width: 768px) {
    ${({ $inner }) => $inner && "display: none;"}
    ${({ $immersive }) => $immersive && "visibility: hidden;"}
  }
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
  gap: 0.8rem;

  > a {
    ${press}
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.9rem;
    width: 4.4rem;
    height: 4.4rem;
    border-radius: ${({ theme }) => theme.radii.pill};
    background: ${({ theme, $overlay }) => ($overlay ? theme.colors.overlay : theme.colors.surface)};
    color: ${({ theme }) => theme.colors.text};
    font-size: 2rem;
  }

  > a > span {
    display: none;
    font-size: 1.5rem;
    color: ${({ theme }) => theme.colors.muted};
  }

  > a:hover {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }

  /* With room to spare, search is a field rather than an icon. */
  @media (min-width: 1020px) {
    > a[href="/search"] {
      width: 24rem;
      padding-inline: 1.6rem;
      justify-content: flex-start;
      > span {
        display: inline;
      }
    }
  }

  /* The search page has its own field; phones get one on Home too. */
  > a[href="/search"].active {
    display: none;
  }
  @media (max-width: 768px) {
    ${({ $home }) => $home && '> a[href="/search"] { display: none; }'}
  }
`;

const Brand = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  min-height: 4.4rem;
  gap: 0.9rem;
  font-size: 2rem;
  font-weight: 700;
  white-space: nowrap;

  img {
    width: 3.6rem;
    height: 3.6rem;
    border-radius: 25%;
  }

  @media (max-width: 380px) {
    gap: 0.5rem;
    font-size: 1.8rem;
    img {
      width: 3rem;
      height: 3rem;
    }
  }
`;

const Nav = styled.nav`
  ${track}
  display: flex;
  justify-self: center;
  view-transition-name: primary-nav;

  @media (max-width: 768px) {
    display: none;
  }
`;

const Pill = styled.span`
  ${trackPill}

  &[data-ready="false"] {
    transition: none;
  }
`;

const NavItem = styled(NavLink)`
  ${press}
  position: relative;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  display: grid;
  place-items: center;
  height: 4rem;
  padding-inline: clamp(1.2rem, 1.6vw, 2.2rem);
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: 1.5rem;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.muted};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }

  &.active {
    color: ${({ theme }) => theme.colors.onAccent};
  }
`;

const FloatingBack = styled(BackButton)`
  display: none;

  @media (max-width: 768px) {
    display: grid;
    position: fixed;
    top: calc(0.7rem + env(safe-area-inset-top, 0px));
    left: var(--page-px);
    z-index: 1500;
    background: ${({ theme }) => theme.colors.overlay};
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
  from { opacity: 0; transform: translateY(var(--page-offset, 0.8rem)); }
`;

const Page = styled.div`
  [data-action="POP"] > & { --page-offset: -0.8rem; }
  animation: ${enter} 360ms var(--ease-standard);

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
  const immersive = pathname.startsWith("/series/") || pathname.startsWith("/movie/");
  const inner = /^\/(search|account|history)$|^\/(vod|live)\/categories\/./.test(pathname);
  const { navRef, pillRef, pillProps } = useSlidingPill();

  return (
    <>
      <Notices />
      <SkipLink href="#main-content">Skip to content</SkipLink>
      {tv ? (
        <TvNavigation />
      ) : (
        <Header $overlay={immersive && !scrolled} $inner={inner} $immersive={immersive}>
          <HeaderInner>
            <Brand to="/" aria-label="Same Server home">
              <img src="/icons/icon-192.webp" width="36" height="36" alt="" />
              Same Server
            </Brand>
            <Nav ref={navRef} aria-label="Primary navigation">
              <Pill ref={pillRef} {...pillProps} />
              <NavItem viewTransition to="/" end>
                Home
              </NavItem>
              <NavItem viewTransition to="/live/categories">Live TV</NavItem>
              <NavItem viewTransition to="/vod/categories">Browse</NavItem>
              <NavItem viewTransition to="/my-list">My List</NavItem>
            </Nav>
            <Tools $overlay={immersive && !scrolled} $home={pathname === "/"}>
              <Search />
              <Expiry />
            </Tools>
          </HeaderInner>
        </Header>
      )}
      <PageArea id="main-content" data-entry={key} data-action={action} tabIndex={-1} aria-busy={loading}>
        <Page key={pathname.startsWith("/series/") ? pathname.split("/")[2] : pathname}>
          <Outlet context={{ tv, toggleLayout }} />
        </Page>
      </PageArea>
      {!tv && immersive && <FloatingBack fallback="/vod/categories" />}
      {!tv && !inner && !immersive && <TabBar />}
      <ScrollRestoration />
    </>
  );
}

export default AppLayout;
