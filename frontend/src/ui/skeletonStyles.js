import styled, { keyframes } from "styled-components";

export const shimmer = keyframes`
  0% {
    background-position: 150% 0;
  }
  100% {
    background-position: -50% 0;
  }
`;

export const SkeletonBlock = styled.div`
  background: rgba(255, 255, 255, 0.06);
  background-image: linear-gradient(
    to right,
    transparent 30%,
    rgba(255, 255, 255, 0.08) 50%,
    transparent 70%
  );
  background-repeat: no-repeat;
  background-size: 200% 100%;
  animation: ${shimmer} 2s infinite linear;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    background-image: none;
    background-color: rgba(255, 255, 255, 0.09);
  }
`;
