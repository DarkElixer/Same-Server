import { PiFilmSlate, PiTelevisionSimple } from "react-icons/pi";
import styled from "styled-components";

const Frame = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: inherit;
  background: linear-gradient(155deg, #28233e, #14121e);
  color: #aba2cc;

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
`;

function Image({ variant, src, altText = "" }) {
  const Icon = variant === "small" ? PiTelevisionSimple : PiFilmSlate;
  return (
    <Frame>
      <Icon aria-hidden="true" />
      {src && (
        <StyledImage
          key={src}
          $variant={variant}
          src={src}
          alt={altText}
          loading="lazy"
          decoding="async"
          onError={(event) => { event.currentTarget.hidden = true; }}
        />
      )}
    </Frame>
  );
}

export default Image;
