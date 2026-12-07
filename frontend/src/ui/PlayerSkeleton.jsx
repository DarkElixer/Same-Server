import styled, { keyframes } from "styled-components";

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const Screen = styled.div`
  width: 100%;
  min-height: ${({ $embedded }) => ($embedded ? "100%" : "100dvh")};
  height: ${({ $embedded }) => ($embedded ? "100%" : "auto")};
  background: ${({ theme }) => theme.colors.background};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Spinner = styled.div`
  width: 5rem;
  height: 5rem;
  border-radius: ${({ theme }) => theme.radii.circle};
  border: 0.4rem solid rgba(255, 255, 255, 0.25);
  border-top-color: ${({ theme }) => theme.colors.accent};
  animation: ${spin} 0.8s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 2.4s;
  }
`;

function PlayerSkeleton({ embedded = false }) {
  return (
    <Screen $embedded={embedded} role="status" aria-label="Connecting to stream">
      <Spinner />
    </Screen>
  );
}

export default PlayerSkeleton;
