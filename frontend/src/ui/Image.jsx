import { PiFilmSlate, PiTelevisionSimple } from "react-icons/pi";
import { useState } from "react";
import styled from "styled-components";

const Frame = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: inherit;
  background: linear-gradient(155deg, #292524, #1c1917);
  color: #79716b;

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
  opacity: ${({ $loaded }) => $loaded ? 1 : 0};
  transition: opacity 0.25s ease;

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
  const Icon = variant === "small" ? PiTelevisionSimple : PiFilmSlate;
  return (
    <Frame>
      <Icon aria-hidden="true" />
      {src && <Poster key={src} variant={variant} src={src} altText={altText} />}
    </Frame>
  );
}

export default Image;
