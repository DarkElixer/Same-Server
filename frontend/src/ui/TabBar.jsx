import { NavLink, useLocation } from "react-router-dom";
import { PiFilmSlateBold, PiHeartBold, PiHouseBold, PiTelevisionSimpleBold } from "react-icons/pi";
import styled from "styled-components";
import { track, trackPill } from "../styles/mixins";

const TABS = [
  { to: "/", label: "Home", icon: <PiHouseBold aria-hidden="true" /> },
  { to: "/live/categories", label: "Live TV", icon: <PiTelevisionSimpleBold aria-hidden="true" /> },
  { to: "/vod/categories", label: "Browse", icon: <PiFilmSlateBold aria-hidden="true" /> },
  { to: "/my-list", label: "My List", icon: <PiHeartBold aria-hidden="true" /> },
];

const Bar = styled.nav`
  display: none;

  @media (max-width: 768px) {
    ${track}
    display: flex;
    position: fixed;
    inset-inline: 1.8rem;
    bottom: calc(1.4rem + env(safe-area-inset-bottom, 0px));
    margin: auto;
    max-width: 46rem;
    padding: 0.5rem;
    box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.45);
    z-index: 1500;
    view-transition-name: primary-nav;
  }
`;

/* The active tab takes 3 of 6 shares, so the pill is always half the bar and only translates. */
const Pill = styled.span`
  ${trackPill}
  top: 0.5rem;
  bottom: 0.5rem;
  left: 0.5rem;
  width: calc((100% - 1rem) / 2);
`;

const Item = styled(NavLink)`
  position: relative;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 0;
  min-width: 0;
  height: 5.4rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: 1.5rem;
  font-weight: 700;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.muted};
  transition:
    flex-grow 340ms var(--ease-standard),
    color 220ms var(--ease-out),
    scale 180ms var(--ease-out);

  svg {
    flex: none;
    font-size: 2.2rem;
  }

  span {
    max-width: 0;
    overflow: hidden;
    opacity: 0;
    transition:
      max-width 340ms var(--ease-standard),
      margin 340ms var(--ease-standard),
      opacity 200ms var(--ease-out);
  }

  &:active {
    scale: 0.97;
  }

  &.active {
    flex-grow: 3;
    color: ${({ theme }) => theme.colors.onAccent};

    span {
      max-width: 9rem;
      margin-left: 0.8rem;
      opacity: 1;
    }
  }

  &:focus-visible {
    outline-offset: -3px;
  }

  @media (prefers-reduced-motion: reduce) {
    &,
    span {
      transition: none;
    }
    &:active {
      scale: none;
    }
  }
`;

function TabBar() {
  const { pathname } = useLocation();
  const active = TABS.findIndex(({ to }) => (to === "/" ? pathname === to : pathname.startsWith(to)));
  return (
    <Bar aria-label="Primary">
      {active !== -1 && (
        <Pill aria-hidden="true" style={{ transform: `translateX(calc(100% / 3 * ${active}))` }} />
      )}
      {TABS.map(({ to, label, icon }) => (
        <Item key={to} viewTransition to={to} end={to === "/"}>
          {icon}
          <span>{label}</span>
        </Item>
      ))}
    </Bar>
  );
}

export default TabBar;
