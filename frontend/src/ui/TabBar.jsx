import { NavLink } from "react-router-dom";
import { PiFilmSlateFill, PiHeartFill, PiHouseFill, PiTelevisionSimpleFill } from "react-icons/pi";
import styled from "styled-components";
import { glassHi } from "../styles/mixins";

const Bar = styled.nav`
  display: none;

  @media (max-width: 768px) {
    ${glassHi}
    display: flex;
    justify-content: space-around;
    position: fixed;
    left: 1.6rem;
    right: 1.6rem;
    bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
    padding: 0.5rem;
    background-color: rgba(7, 7, 15, 0.88);
    border-radius: ${({ theme }) => theme.radii.xl};
    z-index: 1500;
  }
`;

const Item = styled(NavLink)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 4.8rem;
  padding: 0.4rem;
  border-radius: 1.2rem;
  text-align: center;
  gap: 0.4rem;
  font: 600 1.05rem/1.2 "Manrope", sans-serif;
  color: ${({ theme }) => theme.colors.muted};

  svg {
    font-size: 2rem;
  }

  &.active {
    color: ${({ theme }) => theme.colors.text};
    font-weight: 700;
    background: ${({ theme }) => theme.colors.surfaceRaised};

    svg {
      color: ${({ theme }) => theme.colors.accentSoft};
    }
  }
`;

function TabBar() {
  return (
    <Bar aria-label="Primary">
      <Item to="/" end>
        <PiHouseFill />
        Home
      </Item>
      <Item to="/live/categories">
        <PiTelevisionSimpleFill />
        Live TV
      </Item>
      <Item to="/vod/categories">
        <PiFilmSlateFill />
        Movies &amp; Series
      </Item>
      <Item to="/my-list">
        <PiHeartFill />
        My List
      </Item>
    </Bar>
  );
}

export default TabBar;
