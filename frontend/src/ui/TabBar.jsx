import { NavLink } from "react-router-dom";
import { PiFilmSlateFill, PiHeartFill, PiHouseFill, PiTelevisionSimpleFill } from "react-icons/pi";
import styled from "styled-components";
import useSlidingPill from "./useSlidingPill";

const Bar = styled.nav`
  display: none;

  @media (max-width: 768px) {
    display: flex;
    justify-content: space-around;
    position: fixed;
    left: 1.2rem;
    right: 1.2rem;
    margin: auto;
    max-width: 44rem;
    bottom: calc(0.9rem + env(safe-area-inset-bottom, 0px));
    padding: 0.5rem;
    background: rgba(36, 26, 41, 0.92);
    box-shadow: 0 6px 26px #0e0618aa;
    border-radius: 3.4rem;
    border: 1px solid ${({ theme }) => theme.colors.border};
    backdrop-filter: blur(16px) saturate(140%);
    -webkit-backdrop-filter: blur(16px) saturate(140%);
    z-index: 1500;
  }
`;

const Pill = styled.span`
  position: absolute;
  top: 0.5rem;
  bottom: 0.5rem;
  left: 0;
  border-radius: 3rem;
  background: #49283f;
  pointer-events: none;
  opacity: 0;
  transform: translateX(var(--x, 0));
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

const Item = styled(NavLink)`
  position: relative;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 5.6rem;
  padding: 0.4rem;
  border-radius: 3rem;
  text-align: center;
  gap: 0.4rem;
  font:
    600 1.15rem/1.2 "Inter",
    sans-serif;
  color: ${({ theme }) => theme.colors.muted};

  svg {
    font-size: 2rem;
  }

  transition: color 200ms ease-out;

  svg {
    transition: color 200ms ease-out;
  }

  &:active {
    color: ${({ theme }) => theme.colors.text};
  }

  &.active {
    color: ${({ theme }) => theme.colors.text};

    svg {
      color: ${({ theme }) => theme.colors.accentSoft};
    }
  }
`;

function TabBar() {
  const { navRef, pillRef, pillProps, navProps } = useSlidingPill();
  return (
    <Bar ref={navRef} aria-label="Primary" {...navProps}>
      <Pill ref={pillRef} {...pillProps} />
      <Item viewTransition to="/" end>
        <PiHouseFill />
        Home
      </Item>
      <Item viewTransition to="/live/categories">
        <PiTelevisionSimpleFill />
        Live TV
      </Item>
      <Item viewTransition to="/vod/categories">
        <PiFilmSlateFill />
        Browse
      </Item>
      <Item viewTransition to="/my-list">
        <PiHeartFill />
        My List
      </Item>
    </Bar>
  );
}

export default TabBar;
