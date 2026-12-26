import { Link } from "react-router-dom";
import styled from "styled-components";
import { tile } from "../../styles/mixins";

export const Wrapper = styled.div.attrs({ "data-reveal": "" })`
  max-width: var(--page-max);
  margin: 3.2rem auto 0;
  padding: 0 var(--page-px);

  h2 {
    margin: 0;
    font-size: clamp(2rem, 0.5vw + 1.8rem, 2.4rem);
    font-weight: 700;
    line-height: 1.3;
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
  text-underline-offset: 0.25em;
  font-size: 1.4rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.accentSoft};

  &:hover {
    text-decoration: underline;
  }
`;

export const Row = styled.div`
  display: flex;
  gap: 1.2rem;
  overflow-x: auto;
  overflow-y: hidden;
  padding-block: 0.4rem;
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
  min-width: 0;
`;

export const CardLink = styled(Link)`
  display: block;
  padding-bottom: 0.6rem;
  border-radius: 1.6rem;
`;

export const Title = styled.p`
  margin: 0.9rem 0.6rem 0;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Subtitle = styled.p`
  margin: 0.3rem 0.6rem 0;
  font-size: 1.25rem;
  line-height: 1.3;
  color: ${({ theme }) => theme.colors.muted};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
