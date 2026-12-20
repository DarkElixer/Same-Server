import { artworkSources } from "./artworkSources";
import { useEffect, useState } from "react";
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
export default function Artwork({ src, kind, children, onError, ...props }) {
  // When metadata is already cached, start with just the final image.
  const [fallback, setFallback] = useState(!src);
  const [failed, setFailed] = useState(null);
  const [ready, setReady] = useState(null);
  const [finished, setFinished] = useState(null);

  useEffect(() => {
    if (!src || fallback || ready === src) return;
    const timer = setTimeout(() => setFallback(true), 1200);
    return () => clearTimeout(timer);
  }, [src, fallback, ready]);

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
      {(!src || failed === src || (fallback && finished !== src)) && children}
      {src && failed !== src && (
        <Layer
          {...props}
          key={src}
          decoding="async"
          {...artworkSources(src, kind, navigator.connection)}
          onError={(event) => {
            setFailed(src);
            onError?.(event);
          }}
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
