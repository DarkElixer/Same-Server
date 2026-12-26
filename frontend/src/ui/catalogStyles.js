import { Link } from "react-router-dom";
import styled from "styled-components";
import { pill, pillOn, press, tile } from "../styles/mixins";

export const BackLink = styled(Link)`
  ${pill}
  justify-self: start;
  align-self: start;
  padding-left: 1.4rem;
`;

export const IconButton = styled.button`
  ${press}
  display: grid;
  place-items: center;
  flex: none;
  width: 4.4rem;
  height: 4.4rem;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font-size: 1.9rem;
  cursor: pointer;

  &:hover,
  &[data-popup-open] {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }
`;

/* Count on the left, current order on the right. */
export const ResultLine = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 1.2rem;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 1.4rem;
  font-weight: 600;
`;

export const HeaderDescription = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  font-size: 1.45rem;
  line-height: 1.5;
`;

export const MoreButton = styled.button`
  ${pill}

  &:disabled {
    opacity: 0.65;
    cursor: wait;
  }
`;

export const FilterBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

export const FilterButton = styled.button`
  ${pill}
  ${({ $active }) => $active && pillOn}

  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
`;

/* Poster on top, title underneath. Used by rails and catalog grids. */
export const PosterCard = styled.article`
  ${tile}
  flex: 0 0 clamp(14.8rem, 14vw, 20rem);
  min-width: 0;

  p {
    margin: 0.9rem 0.6rem 0.4rem;
    height: 2.6em;
    font-size: 1.4rem;
    font-weight: 600;
    line-height: 1.3;
    overflow: hidden;
    overflow-wrap: anywhere;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }
`;

export const PosterLink = styled(Link)`
  display: block;
  border-radius: 1.6rem;
`;

export const Art = styled.div`
  position: relative;
  aspect-ratio: ${({ $ratio }) => $ratio || "2 / 3"};
  border-radius: 1.6rem;
  overflow: hidden;
`;
