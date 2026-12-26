import { PiFilmSlate, PiTelevisionSimple } from "react-icons/pi";
import { useInView } from "react-intersection-observer";
import { useState } from "react";
import styled from "styled-components";

const Frame = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: inherit;
  background: var(--surface-raised);
  color: var(--muted);

  svg {
    width: min(24%, 3.2rem);
    height: auto;
  }
`;

const StyledImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: ${({ $variant }) => $variant === "small" ? "contain" : "cover"};
  background: var(--surface-raised);
  opacity: ${({ $loaded }) => $loaded ? 1 : 0};
  transition: opacity 220ms linear;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// Own component so the fade state resets when src changes.
function Poster({ variant, src, altText }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <StyledImage
      // A cached image can finish before React attaches onLoad.
      ref={(node) => { if (node?.complete && node.naturalWidth) setLoaded(true); }}
      $variant={variant}
      $loaded={loaded}
      src={src}
      alt={altText}
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={(event) => { event.currentTarget.hidden = true; }}
    />
  );
}

function Image({ variant, src, altText = "" }) {
  const { ref, inView } = useInView({ rootMargin: "350px 200px", triggerOnce: true, fallbackInView: true });
  const Icon = variant === "small" ? PiTelevisionSimple : PiFilmSlate;
  return (
    <Frame ref={ref}>
      <Icon aria-hidden="true" />
      {src && inView && <Poster key={src} variant={variant} src={src} altText={altText} />}
    </Frame>
  );
}

export default Image;
