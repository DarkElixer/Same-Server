import { Link } from "react-router-dom";
import styled from "styled-components";
import { tile } from "../../styles/mixins";

export const Wrapper = styled.div.attrs({ "data-reveal": "" })`
  max-width: var(--page-max);
  margin: 2.8rem auto 0;
  padding: 0 var(--page-px);

  h2 {
    margin: 0;
    font:
      700 clamp(1.9rem, 1.2vw + 1.5rem, 2.7rem)/1.2 "Inter",
      sans-serif;
    letter-spacing: -0.025em;
  }
`;

export const RowHeader = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.6rem;
`;

export const ViewAllLink = styled(Link)`
  white-space: nowrap;
  flex: none;
  display: inline-flex;
  align-items: center;
  min-height: 4.4rem;
  text-decoration: none;
  text-underline-offset: 0.25em;
  font-size: 1.3rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.muted};
  transition: color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.accentSoft};
  }
`;

export const Row = styled.div`
  display: flex;
  gap: 1.2rem;
  overflow-x: auto;
  /* overflow-x:auto makes overflow-y auto too; clip it and leave headroom for the hover lift (8px) */
  overflow-y: hidden;
  padding: 1.2rem 0.3rem 0.6rem;
  margin-top: 0;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }

  > * {
    scroll-snap-align: start;
  }
`;

export const Card = styled.div`
  ${tile}
  flex: 0 0 clamp(21rem, 21vw, 29rem);
  aspect-ratio: 16/10;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;

  @media (max-width: 600px) {
    flex-basis: calc(50% - 0.6rem);
  }
`;

export const CardLink = styled(Link)`
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0.9rem;
  box-sizing: border-box;
  color: ${({ theme }) => theme.colors.text};
`;

export const Title = styled.p`
  position: relative;
  z-index: 2;
  font-size: 1.35rem;
  font-weight: 600;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Subtitle = styled.p`
  position: relative;
  z-index: 2;
  margin-top: 0.3rem;
  font-size: 1.15rem;
  color: ${({ theme }) => theme.colors.muted};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
