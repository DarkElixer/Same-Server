import styled from "styled-components";
import { Link } from "react-router-dom";
import { PiCompassRose } from "react-icons/pi";
import { StateIcon } from "./CatalogState";
import { ctaButton } from "../styles/mixins";

const StyledPage = styled.section`
  position: relative;
  min-height: 65dvh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 1.6rem;
  text-align: center;
  padding: 0 2rem;
`;

const Code = styled.h1`
  font: 700 clamp(3rem, 6vw, 5.4rem)/1 "Urbanist", sans-serif;
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.colors.text};
`;

const Para = styled.p`
  font: 500 1.6rem/1.6 "Urbanist", sans-serif;
  color: ${({ theme }) => theme.colors.muted};
`;

const StyledLink = styled(Link)`
  ${ctaButton}
  min-height: 4.4rem;
`;

function NotFound() {
  return (
    <StyledPage>
      <StateIcon aria-hidden="true">
        <PiCompassRose />
      </StateIcon>
      <Code>Page not found</Code>
      <Para>The link may have moved or expired.</Para>
      <StyledLink to="/">Back to Home</StyledLink>
    </StyledPage>
  );
}

export default NotFound;
