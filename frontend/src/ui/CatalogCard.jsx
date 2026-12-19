import QuickPlay from "./QuickPlay";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { Box } from "./Box";
import TitlePoster from "./TitlePoster";
import FavoriteButton from "./FavoriteButton";

const Target = styled(Link)`
  display: block;
  position: absolute;
  inset: 0;

  &:focus-visible {
    outline-offset: -3px;
  }
`;

export default function CatalogCard({ item, onToggle }) {
  return (
    <Box data-poster as="article" $variant={item.type === "live" ? "small" : undefined}>
      <Target viewTransition to={item.url}>
        <TitlePoster item={item} />
        <p>{item.title}</p>
      </Target>
      <QuickPlay item={item} grid />
      <FavoriteButton item={item} onToggle={onToggle} />
    </Box>
  );
}
