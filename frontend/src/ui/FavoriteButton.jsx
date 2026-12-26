import { PiHeartBold, PiHeartFill } from "react-icons/pi";
import styled, { keyframes } from "styled-components";
import { useIsFavorite, toggleFavorite } from "../util/favorites";

// The icon remounts when it flips between outline and filled, which replays this.
const pop = keyframes`
  from { scale: 0.8; }
`;

const Button = styled.button`
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  z-index: 101;
  width: 4.4rem;
  height: 4.4rem;
  display: grid;
  place-items: center;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;

  /* A 34px disc inside a 44px target. */
  svg {
    box-sizing: border-box;
    width: 3.4rem;
    height: 3.4rem;
    padding: 0.8rem;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.overlay};
    color: ${({ $favorited, theme }) => ($favorited ? theme.colors.danger : "inherit")};
    transition: background-color 220ms var(--ease-out);
  }

  &:hover svg {
    background: ${({ theme }) => theme.colors.background};
  }

  &:active {
    scale: 0.9;
  }

  @media (prefers-reduced-motion: no-preference) {
    svg {
      animation: ${pop} 340ms var(--ease-out);
    }
  }
`;

function FavoriteButton({ item, onToggle }) {
  const favorited = useIsFavorite(item.id);

  function handleClick(e) {
    e.preventDefault();
    e.stopPropagation();
    const newState = toggleFavorite(item);
    onToggle?.(newState, item);
  }

  return (
    <Button
      type="button"
      onClick={handleClick}
      $favorited={favorited}
      aria-label={`${favorited ? "Remove" : "Save"} ${item.title} ${favorited ? "from" : "to"} My List`}
    >
      {favorited ? <PiHeartFill /> : <PiHeartBold />}
    </Button>
  );
}

export default FavoriteButton;
