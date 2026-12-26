import { Link } from "react-router-dom";
import { PiPlayFill } from "react-icons/pi";
import styled from "styled-components";
import { getContinueWatching } from "../util/continueWatching";

const Play = styled(Link)`
  display: grid;
  place-items: center;
  position: absolute;
  z-index: 4;
  right: 1.2rem;
  /* Clears the two-line title under the artwork. */
  bottom: 6.4rem;
  width: 4.4rem;
  height: 4.4rem;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.onAccent};
  font-size: 1.8rem;
  box-shadow: 0 0.4rem 1rem rgba(0, 0, 0, 0.3);
  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
  }
  &:active {
    scale: 0.94;
  }
  @media (hover: hover) {
    opacity: 0;
    translate: 0 0.8rem;
    pointer-events: none;
    *:hover > &,
    &:focus-visible,
    *:focus-within > & {
      opacity: 1;
      translate: none;
      pointer-events: auto;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    transition:
      opacity 200ms var(--ease-out),
      translate 360ms var(--ease-standard),
      background-color 220ms var(--ease-out),
      scale 180ms var(--ease-out);
  }
`;
export default function QuickPlay({ item }) {
  const progress = getContinueWatching().find((entry) =>
    item.type === "series" ? entry.url.startsWith(item.url + "/") : entry.url === item.play,
  );
  const url = progress?.url || item.play;
  if (!url) return null;
  return (
    <Play viewTransition to={url} aria-label={`${progress ? "Resume" : "Play"} ${item.title}`}>
      <PiPlayFill />
    </Play>
  );
}
