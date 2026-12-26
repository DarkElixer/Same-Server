import styled, { keyframes } from "styled-components";

const pulse = keyframes`
  to { opacity: 0.45; }
`;

export const SkeletonBlock = styled.div`
  background: ${({ theme }) => theme.colors.surfaceRaised};
  animation: ${pulse} 700ms var(--ease-in-out) infinite alternate;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
