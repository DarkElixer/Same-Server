import { Link } from "react-router-dom";
import { PiPlayFill } from "react-icons/pi";
import styled from "styled-components";
import { getContinueWatching } from "../util/continueWatching";

const Play = styled(Link)`
  display: grid;
  place-items: center;
  position: absolute;
  z-index: 4;
  right: 0.8rem;
  bottom: ${({ $grid }) => ($grid ? "5.6rem" : "4.6rem")};
  width: 4.4rem;
  height: 4.4rem;
  border-radius: 50%;
  background: #f2a4d1;
  color: #241125;
  font-size: 2rem;
  box-shadow: 0 3px 16px #170e1baa;
  @media (hover: hover) {
    opacity: 0;
    pointer-events: none;
    *:hover > &,
    &:focus-visible,
    *:focus-within > & {
      opacity: 1;
      pointer-events: auto;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    transition: opacity 0.18s;
  }
`;
export default function QuickPlay({ item, grid = false }) {
  const progress = getContinueWatching().find((entry) =>
    item.type === "series" ? entry.url.startsWith(item.url + "/") : entry.url === item.play,
  );
  const url = progress?.url || item.play;
  if (!url) return null;
  return (
    <Play viewTransition $grid={grid} to={url} aria-label={`${progress ? "Resume" : "Play"} ${item.title}`}>
      <PiPlayFill />
    </Play>
  );
}
