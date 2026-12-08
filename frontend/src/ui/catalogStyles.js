import { Link } from "react-router-dom";
import styled from "styled-components";
import { pill, pillOn } from "../styles/mixins";

export const BackLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-self: start;
  align-self: start;
  gap: 0.6rem;
  min-height: 4.4rem;
  font-size: 1.4rem;
  font-weight: 700;

  &:any-link {
    color: ${({ theme }) => theme.colors.accentSoft};
  }

  &:hover {
    text-decoration: underline;
  }
`;

export const HeaderDescription = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  font-size: 1.45rem;
  line-height: 1.5;
`;

export const MoreButton = styled.button`
  ${pill}
  min-height: 4.4rem;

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
  min-height: 4.4rem;
  ${({ $active }) => $active && pillOn}

  &[aria-pressed="true"]::before {
    content: "✓";
    font-weight: 800;
  }
`;
