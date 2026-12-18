import QuickPlay from "./QuickPlay";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { Box } from "./Box";
import Image from "./Image";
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
    <Box as="article" $variant={item.type === "live" ? "small" : undefined}>
      <Target to={item.url}>
        <Image variant={item.type === "live" ? "small" : undefined} src={item.poster} altText="" />
        <p>{item.title}</p>
      </Target>
      <QuickPlay item={item} grid />
      <FavoriteButton item={item} onToggle={onToggle} />
    </Box>
  );
}
