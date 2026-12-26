import Rail from "./Rail";
import { useFavorites } from "../../util/favorites";
import { Heading } from "../../ui/Heading";
import FavoriteButton from "../../ui/FavoriteButton";
import TitlePoster from "../../ui/TitlePoster";
import { Art } from "../../ui/catalogStyles";
import { Wrapper, RowHeader, ViewAllLink, Card, CardLink, Title } from "./homeRowStyles";

const PREVIEW_LIMIT = 10;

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
              <Art $ratio="16 / 10">
                <TitlePoster item={item} wide />
              </Art>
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
