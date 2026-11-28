import { Link } from "react-router-dom";
import styled from "styled-components";
import { PiArrowClockwise, PiFilmSlate } from "react-icons/pi";
import { pill } from "../styles/mixins";

const State = styled.section`
  display: grid;
  justify-items: start;
  align-content: center;
  gap: 1rem;
  max-width: var(--page-max);
  min-height: 22rem;
  margin: 1.8rem auto;
  padding: 2rem var(--page-px);

  h2 {
    font: 700 2rem/1.3 "Space Grotesk", sans-serif;
  }

  p {
    color: ${({ theme }) => theme.colors.muted};
    font-size: 1.5rem;
    line-height: 1.55;
  }
`;

const Action = styled.button`
  ${pill}
  min-height: 4.4rem;
  margin-top: 0.4rem;
`;

export default function CatalogState({ title, description, retry, to, actionLabel }) {
  return (
    <State>
      <h2 role={retry ? "alert" : undefined}>{title}</h2>
      {description && <p>{description}</p>}
      {retry && (
        <Action type="button" onClick={() => retry()}>
          <PiArrowClockwise aria-hidden="true" /> Try again
        </Action>
      )}
      {to && (
        <Action as={Link} to={to}>
          <PiFilmSlate aria-hidden="true" /> {actionLabel}
        </Action>
      )}
    </State>
  );
}
