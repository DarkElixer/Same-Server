import styled from "styled-components";
import { Link } from "react-router-dom";
import { PiWarningCircle } from "react-icons/pi";
import { ctaButton } from "../styles/mixins";

const StyledError = styled.div`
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

const Icon = styled(PiWarningCircle)`
  font-size: 4.4rem;
  color: ${({ theme }) => theme.colors.accentSoft};
`;

const Title = styled.h1`
  font: 700 2rem/1.3 "Space Grotesk", sans-serif;
  letter-spacing: -0.02em;
`;

const Message = styled.p`
  font: 400 1.5rem/1.6 "Manrope", sans-serif;
  color: ${({ theme }) => theme.colors.muted};
  max-width: 42ch;
`;

const HomeLink = styled(Link)`
  ${ctaButton}
  min-height: 4.4rem;
`;

function Error() {
  return (
    <StyledError>
      <Icon aria-hidden="true" />
      <Title role="alert">Something went wrong</Title>
      <Message>Try loading this page again, or return to Home.</Message>
      <HomeLink as="button" type="button" onClick={() => window.location.reload()}>Try again</HomeLink>
      <Link to="/">Back to Home</Link>
    </StyledError>
  );
}

export default Error;
