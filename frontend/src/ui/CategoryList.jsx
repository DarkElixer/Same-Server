import { useQueryClient } from "@tanstack/react-query";
import { portal } from "../constants/servicesConstants";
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
  position: relative;
  overflow: hidden;
  isolation: isolate;
  img {
    position: absolute;
    inset: 0 0 0 auto;
    width: 50%;
    height: 100%;
    object-fit: cover;
    z-index: -1;
    opacity: 0.48;
    mask-image: linear-gradient(90deg, transparent, #000);
  }
  min-height: 8rem;
  overflow-wrap: anywhere;
  background: linear-gradient(110deg, #382338, #251c30);
  li:nth-child(3n + 2) & {
    background: linear-gradient(115deg, #352844, #24202e);
  }
  li:nth-child(3n) & {
    background: linear-gradient(115deg, #44263a, #261d29);
  }
  padding: 1rem 1.4rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 1.2rem;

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
  const client = useQueryClient();
  function artwork(id) {
    if (live) return null;
    const row = client.getQueryData(["vodRow", id]) || client.getQueryData(["vod", id])?.pages?.[0];
    const image = row?.data?.find((item) => item.screenshot_uri)?.screenshot_uri;
    return image ? <img alt="" loading="lazy" src={portal + image} /> : null;
  }
  const Icon = live ? PiTelevisionSimple : PiFilmSlate;

  return (
    <List>
      {items.map(({ id, title }) => (
        <li key={id}>
          <Category to={`/${live ? "live" : "vod"}/categories/${replaceSpecialChars(title)}-${id}`}>
            <Icon aria-hidden="true" />
            <span>{title}</span>
            {artwork(id)}
            <PiCaretRight aria-hidden="true" />
          </Category>
        </li>
      ))}
    </List>
  );
}
