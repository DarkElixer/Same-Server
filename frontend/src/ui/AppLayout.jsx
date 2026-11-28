import { NavLink, Outlet, ScrollRestoration, useNavigation } from "react-router-dom";
import styled from "styled-components";
import Search from "./Search";
import TabBar from "./TabBar";

const Header = styled.header`
  position: sticky;
  top: 0;
  padding-top: env(safe-area-inset-top, 0px);
  z-index: 1500;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.45), transparent);
`;

const HeaderInner = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: calc(var(--app-header-height) - 1.2rem);
  max-width: var(--page-max);
  margin: 0.6rem auto;
  padding: 0.4rem var(--page-px);
  gap: 1.6rem;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.03));
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 1.6rem;
  box-shadow: 0 0.8rem 2.8rem rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);

  @supports not (backdrop-filter: blur(1px)) {
    background: rgba(18, 18, 24, 0.9);
  }
  transition: background 220ms ease, border-color 220ms ease, box-shadow 220ms ease;

  &:hover {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.13), rgba(255, 255, 255, 0.05));
    border-color: rgba(255, 255, 255, 0.2);
    box-shadow: 0 1rem 3.2rem rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.16);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  @media (max-width: 768px) {
    margin-block: 0.4rem;
    padding-inline: 1.2rem;
    border-radius: 1.2rem;
  }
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
