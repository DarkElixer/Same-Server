import styled, { keyframes } from "styled-components";

const Wrap = styled.div`
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: -1;
`;

const breathe = keyframes`
  0%, 100% { opacity: 0.75; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.08); }
`;

const Blob = styled.div`
  position: absolute;
  border-radius: 50%;
  filter: blur(120px);
  animation: ${breathe} 14s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

// Luminous core: a brighter, tighter halo with a soft white shadow so it reads as light, not a shape.
const Glow = styled(Blob)`
  filter: blur(80px);
  box-shadow: 0 0 160px 60px rgba(255, 255, 255, 0.06);
  animation-duration: 10s;
`;

function AuroraBackdrop() {
  return (
    <Wrap aria-hidden="true">
      <Blob style={{ width: 900, height: 640, left: -180, top: -240, background: "rgba(255,255,255,.09)" }} />
      <Blob style={{ width: 760, height: 560, right: -160, top: -140, background: "rgba(210,215,235,.07)", animationDelay: "-5s" }} />
      <Blob style={{ width: 820, height: 520, left: "20%", bottom: -320, background: "rgba(255,255,255,.05)", animationDelay: "-9s" }} />
      <Glow style={{ width: 420, height: 260, left: "calc(50% - 210px)", top: -120, background: "rgba(255,255,255,.16)" }} />
    </Wrap>
  );
}

export default AuroraBackdrop;
