import { useState } from "react";
import styled, { keyframes } from "styled-components";

const fade = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const Layer = styled.img`
  && {
    position: absolute;
    inset: 0;
    opacity: 0;
    animation: none;
  }
  &&[data-ready] {
    opacity: 1;
    animation: ${fade} 450ms ease-in-out;
  }
`;

// Keep the provider image mounted while the new artwork loads and fades over it.
export default function Artwork({ src, children, ...props }) {
  const [ready, setReady] = useState(null);
  const [finished, setFinished] = useState(null);

  async function reveal({ currentTarget: image }) {
    try {
      await image.decode?.();
    } catch {
      if (!image.naturalWidth) return;
    }
    if (!image.isConnected) return;
    setReady(src);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setFinished(src);
  }

  return (
    <>
      {(!src || finished !== src) && children}
      {src && (
        <Layer
          {...props}
          key={src}
          src={src}
          alt=""
          data-ready={ready === src || undefined}
          style={finished === src ? { animation: "none" } : undefined}
          onLoad={reveal}
          onAnimationEnd={() => setFinished(src)}
        />
      )}
    </>
  );
}
