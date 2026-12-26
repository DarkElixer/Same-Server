import { PiCaretLeftBold } from "react-icons/pi";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { IconButton } from "./catalogStyles";

/* Inner screens replace the app header with this on phones. */
export const ScreenBar = styled.div`
  display: grid;
  grid-template-columns: minmax(4.4rem, auto) 1fr minmax(4.4rem, auto);
  align-items: center;
  gap: 1.2rem;
  max-width: var(--page-max);
  margin-inline: auto;
  padding: clamp(1.2rem, 2.5vw, 2.8rem) var(--page-px) 0;

  h1 {
    font-size: clamp(2.8rem, 1.6vw + 2rem, 4.2rem);
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.02em;
    overflow-wrap: anywhere;
  }

  @media (max-width: 768px) {
    position: sticky;
    top: 0;
    z-index: 200;
    padding-block: calc(0.7rem + env(safe-area-inset-top, 0px)) 0.7rem;
    background: ${({ theme }) => theme.colors.background};

    h1 {
      font-size: 2rem;
      text-align: center;
      letter-spacing: 0;
    }
  }
`;

export const TextButton = styled.button`
  min-height: 4.4rem;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.accentSoft};
  font-size: 1.4rem;
  font-weight: 700;
  cursor: pointer;
`;

export function BackButton({ fallback = "/", ...props }) {
  const navigate = useNavigate();
  return (
    <IconButton
      type="button"
      aria-label="Back"
      onClick={() =>
        window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback, { replace: true, viewTransition: true })
      }
      {...props}
    >
      <PiCaretLeftBold aria-hidden="true" />
    </IconButton>
  );
}

export default function ScreenHeader({ title, fallback, children }) {
  return (
    <ScreenBar>
      <BackButton fallback={fallback} />
      <h1>{title}</h1>
      {children}
    </ScreenBar>
  );
}
