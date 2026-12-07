import { NavLink, Outlet, ScrollRestoration, useLocation, useNavigation } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import Search from "./Search";
import TabBar from "./TabBar";
import useSlidingPill from "./useSlidingPill";

const Header = styled.header`
  position: sticky;
  top: 0;
  display: flow-root; /* keeps the pill's top margin inside the header instead of collapsing out above it */
  padding-top: env(safe-area-inset-top, 0px);
  z-index: 1500;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.45), transparent);
`;

const HeaderInner = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  min-height: calc(var(--app-header-height) - 0.6rem);
  max-width: calc(var(--page-max) - 2 * var(--page-px));
  margin: 0.6rem var(--page-px) 0;
  padding: 0.6rem 2rem;
  gap: 2.4rem;

  > :last-child {
    justify-self: end;
  }

  @media (min-width: 1700px) {
    margin-inline: auto;
  }

  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.03));
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 1.6rem;
  box-shadow: 0 0.8rem 2.8rem rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);

  @supports not (backdrop-filter: blur(1px)) {
    background: rgba(18, 18, 24, 0.9);
  }

  @media (max-width: 768px) {
    display: flex;
    justify-content: space-between;
    margin: 0.8rem 1.2rem 0;
    padding: 0.4rem 1.2rem;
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
  gap: clamp(0.2rem, 1vw, 0.6rem);
  align-self: stretch;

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
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
  pointer-events: none;
  opacity: 0;
  transform: translate(var(--x, 0), -50%);
  width: var(--w, 0);

  &[data-ready="true"] {
    opacity: 1;
    transition: transform 380ms cubic-bezier(0.16, 1, 0.3, 1),
      width 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out;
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
  padding: 0.9rem 1.6rem;
  font-size: 1.35rem;
  font-weight: 700;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.muted};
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
  from { opacity: 0; transform: translateY(0.8rem); }
  to { opacity: 1; transform: none; }
`;

const Page = styled.div`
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
  const navigation = useNavigation();
  const loading = navigation.state === "loading";
  const { pathname } = useLocation();
  const { navRef, pillRef, pillProps, navProps } = useSlidingPill();

  return (
    <>
      <SkipLink href="#main-content">Skip to content</SkipLink>
      <Header>
        <HeaderInner>
          <Brand to="/" aria-label="Same-Server home">Same-Server</Brand>
          <Nav ref={navRef} aria-label="Primary navigation" {...navProps}>
            <Pill ref={pillRef} {...pillProps} />
            <NavItem to="/" end>Home</NavItem>
            <NavItem to="/live/categories">Live TV</NavItem>
            <NavItem to="/vod/categories">Movies &amp; Series</NavItem>
            <NavItem to="/my-list">My List</NavItem>
          </Nav>
          <Search />
        </HeaderInner>
      </Header>
      <PageArea id="main-content" tabIndex={-1} aria-busy={loading}>
        <Page key={pathname}>
          <Outlet />
        </Page>
      </PageArea>
      <TabBar />
      <ScrollRestoration />
    </>
  );
}

export default AppLayout;
