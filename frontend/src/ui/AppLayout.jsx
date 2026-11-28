import { NavLink, Outlet, ScrollRestoration, useNavigation } from "react-router-dom";
import styled from "styled-components";
import { glassHi } from "../styles/mixins";
import Search from "./Search";
import TabBar from "./TabBar";

const Header = styled.header`
  ${glassHi}
  position: sticky;
  top: 0;
  padding-top: env(safe-area-inset-top, 0px);
  z-index: 1500;
  background-color: rgba(7, 7, 15, 0.88);
  border-width: 0 0 1px;
`;

const HeaderInner = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: var(--app-header-height);
  max-width: var(--page-max);
  margin-inline: auto;
  padding-inline: var(--page-px);
  gap: 1.6rem;
`;

const Brand = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  min-height: 4.4rem;
  gap: 0.9rem;
  font: 700 1.7rem/1 "Space Grotesk", sans-serif;
  white-space: nowrap;

  &::before {
    content: "";
    width: 0.9rem;
    height: 0.9rem;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.gradientBar};
  }
`;

const Nav = styled.nav`
  position: relative;
  display: flex;
  align-items: center;
  gap: clamp(0.4rem, 2vw, 2.4rem);
  align-self: stretch;
  isolation: isolate;
  overflow: hidden;
  transition: transform 220ms ease;

  &::before {
    content: "";
    position: absolute;
    inset: auto 0 0;
    height: 2px;
    background: linear-gradient(
      90deg,
      transparent,
      ${({ theme }) => theme.colors.accentSoft},
      ${({ theme }) => theme.colors.accent2},
      transparent
    );
    background-size: 220% 100%;
    opacity: 0.45;
    pointer-events: none;
    animation: navRailSweep 4.8s ease-in-out infinite;
  }

  @keyframes navRailSweep {
    0%,
    100% {
      background-position: 100% 0;
      opacity: 0.2;
    }

    50% {
      background-position: 0 0;
      opacity: 0.65;
    }
  }

  &:has(a:hover),
  &:has(a:focus-visible) {
    transform: translateY(-1px);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &::before {
      animation: none;
      opacity: 0.35;
    }
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavItem = styled(NavLink)`
  display: grid;
  place-items: center;
  padding-inline: 0.6rem;
  border-bottom: 2px solid transparent;
  font-size: 1.35rem;
  font-weight: 700;
  white-space: nowrap;

  &:not(.active) {
    color: ${({ theme }) => theme.colors.muted};
  }

  &:hover,
  &.active {
    color: ${({ theme }) => theme.colors.text};
  }

  &.active {
    border-bottom-color: ${({ theme }) => theme.colors.accentSoft};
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

const PageArea = styled.main`
  min-height: calc(100dvh - var(--app-header-height));

  @media (max-width: 768px) {
    padding-bottom: calc(8.8rem + env(safe-area-inset-bottom, 0px));
  }
`;

function AppLayout() {
  const navigation = useNavigation();
  const loading = navigation.state === "loading";

  return (
    <>
      <SkipLink href="#main-content">Skip to content</SkipLink>
      <Header>
        <HeaderInner>
          <Brand to="/" aria-label="Same-Server home">Same-Server</Brand>
          <Nav aria-label="Primary navigation">
            <NavItem to="/" end>Home</NavItem>
            <NavItem to="/live/categories">Live TV</NavItem>
            <NavItem to="/vod/categories">Movies &amp; Series</NavItem>
            <NavItem to="/my-list">My List</NavItem>
          </Nav>
          <Search />
        </HeaderInner>
      </Header>
      <PageArea id="main-content" tabIndex={-1} aria-busy={loading}>
        <Outlet />
      </PageArea>
      <TabBar />
      <ScrollRestoration />
    </>
  );
}

export default AppLayout;
