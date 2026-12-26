import { Link } from "react-router-dom";
import styled from "styled-components";
import { PiFilmSlate, PiWarningCircle } from "react-icons/pi";
import { ctaButton } from "../styles/mixins";

export const StateIcon = styled.span`
  display: grid;
  place-items: center;
  width: 7.6rem;
  height: 7.6rem;
  margin-bottom: 0.8rem;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.tint};
  color: ${({ theme }) => theme.colors.accentSoft};
  font-size: 3rem;
`;

const State = styled.section.attrs({ "data-reveal": "" })`
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 1rem;
  max-width: 48rem;
  min-height: 38rem;
  margin: 0 auto;
  padding: 2rem var(--page-px);
  text-align: center;

  h2 {
    font-size: 2rem;
    font-weight: 700;
    line-height: 1.3;
  }

  p {
    color: ${({ theme }) => theme.colors.muted};
    font-size: 1.5rem;
    line-height: 1.5;
    text-wrap: balance;
  }
`;

const Action = styled.button`
  ${ctaButton}
  margin-top: 1rem;
`;

export default function CatalogState({ title, description, retry, to, actionLabel, onAction, icon = <PiFilmSlate /> }) {
  return (
    <State>
      <StateIcon aria-hidden="true">{retry ? <PiWarningCircle /> : icon}</StateIcon>
      <h2 role={retry ? "alert" : undefined}>{title}</h2>
      {description && <p>{description}</p>}
      {(retry || onAction) && (
        <Action type="button" onClick={() => (retry || onAction)()}>
          {retry ? "Try again" : actionLabel}
        </Action>
      )}
      {to && (
        <Action as={Link} to={to}>
          {actionLabel}
        </Action>
      )}
    </State>
  );
}
