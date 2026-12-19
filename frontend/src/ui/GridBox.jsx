import styled from "styled-components";

export const GridBox = styled.div.attrs(({ $compact }) => ({ "data-grid": $compact ? "compact" : "posters" }))`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, ${({ $compact }) => $compact ? "25rem" : "16rem"}), 1fr));
  gap: clamp(1rem, 1.6vw, 1.8rem);
  max-width: var(--page-max);
  margin: 2.4rem auto;
  padding-inline: var(--page-px);

  > :not(footer) {
    min-width: 0;
    min-height: 0;
    ${({ $compact }) => !$compact && "box-sizing:content-box; height:auto; padding-bottom:4.8rem;"}
    aspect-ratio: ${({ $compact }) => $compact ? "auto" : "2 / 3"};
  }

  > footer {
    grid-column: 1 / -1;
  }

  @media (max-width: 600px) {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, ${({ $compact }) => $compact ? "22rem" : "12.8rem"}), 1fr));
    margin-block: 1.6rem;
  }
`;
