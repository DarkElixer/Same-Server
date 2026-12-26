import styled from "styled-components";
import { Link } from "react-router-dom";
import { PiWarningCircle } from "react-icons/pi";
import { StateIcon } from "./CatalogState";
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

const Title = styled.h1`
  font: 700 2rem/1.3 "Urbanist", sans-serif;
  letter-spacing: -0.02em;
`;

const Message = styled.p`
  font: 500 1.5rem/1.6 "Urbanist", sans-serif;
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
      <StateIcon aria-hidden="true">
        <PiWarningCircle />
      </StateIcon>
      <Title role="alert">Something went wrong</Title>
      <Message>Try loading this page again, or return to Home.</Message>
      <HomeLink as="button" type="button" onClick={() => window.location.reload()}>Try again</HomeLink>
      <Link to="/">Back to Home</Link>
    </StyledError>
  );
}

export default Error;
