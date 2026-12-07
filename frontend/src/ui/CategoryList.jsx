import { Link } from "react-router-dom";
import { PiCaretRight, PiFilmSlate, PiTelevisionSimple } from "react-icons/pi";
import styled from "styled-components";
import { replaceSpecialChars } from "../util/helper";

const List = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 27rem), 1fr));
  gap: 0.8rem 1.2rem;
  max-width: var(--page-max);
  margin: 2.4rem auto;
  padding-inline: var(--page-px);
  list-style: none;

  @media (max-width: 768px) {
    margin-top: 1.8rem;
  }
`;

const Category = styled(Link)`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 1.2rem;
  min-height: 6rem;
  padding: 1rem 1.4rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 1.2rem;
  background: ${({ theme }) => theme.colors.surface};
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.3;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }

  svg:first-child {
    color: ${({ theme }) => theme.colors.accentSoft};
    font-size: 2rem;
  }

  svg:last-child {
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export default function CategoryList({ items, live }) {
  const Icon = live ? PiTelevisionSimple : PiFilmSlate;

  return (
    <List>
      {items.map(({ id, title }) => (
        <li key={id}>
          <Category to={`${replaceSpecialChars(title)}-${id}`}>
            <Icon aria-hidden="true" />
            <span>{title}</span>
            <PiCaretRight aria-hidden="true" />
          </Category>
        </li>
      ))}
    </List>
  );
}
