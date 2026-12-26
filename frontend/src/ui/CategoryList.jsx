import { useQueryClient } from "@tanstack/react-query";
import { portal } from "../constants/servicesConstants";
import { Link } from "react-router-dom";
import { PiCaretRight, PiFilmSlate, PiTelevisionSimple } from "react-icons/pi";
import styled from "styled-components";
import { press } from "../styles/mixins";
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
  min-height: 7.6rem;
  overflow-wrap: anywhere;
  padding: 1rem 1.6rem 1rem 1.2rem;
  border-radius: 2rem;
  ${press}
  background: ${({ theme }) => theme.colors.surface};
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.3;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }

  svg:first-child {
    box-sizing: border-box;
    width: 4.4rem;
    height: 4.4rem;
    padding: 1.2rem;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.tint};
    color: ${({ theme }) => theme.colors.accentSoft};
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
