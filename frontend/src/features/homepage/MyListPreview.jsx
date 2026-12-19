import Rail from "./Rail";
import styled from "styled-components";
import { useFavorites } from "../../util/favorites";
import { Heading } from "../../ui/Heading";
import FavoriteButton from "../../ui/FavoriteButton";
import TitlePoster from "../../ui/TitlePoster";
import { Wrapper, RowHeader, ViewAllLink, Card, CardLink, Title } from "./homeRowStyles";

const PREVIEW_LIMIT = 10;

const Scrim = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(0deg, rgba(23, 14, 27, 1), transparent 75%);
`;

function MyListPreview() {
  const items = useFavorites();

  if (items.length === 0) return null;

  return (
    <Wrapper>
      <RowHeader>
        <Heading as="h2" $type="title">
          My List
        </Heading>
        <ViewAllLink to="/my-list">See all</ViewAllLink>
      </RowHeader>
      <Rail title="My List">
        {items.slice(0, PREVIEW_LIMIT).map((item) => (
          <Card key={item.id}>
            <CardLink to={item.url} viewTransition>
              <TitlePoster item={item} wide />
              <Scrim />
              <Title>{item.title}</Title>
            </CardLink>
            <FavoriteButton item={item} />
          </Card>
        ))}
      </Rail>
    </Wrapper>
  );
}

export default MyListPreview;
