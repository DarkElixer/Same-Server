import QuickPlay from "./QuickPlay";
import TitlePoster from "./TitlePoster";
import FavoriteButton from "./FavoriteButton";
import { Art, PosterCard, PosterLink } from "./catalogStyles";

export default function CatalogCard({ item, onToggle }) {
  return (
    <PosterCard data-poster>
      <PosterLink viewTransition to={item.url}>
        <Art>
          <TitlePoster item={item} />
        </Art>
        <p>{item.title}</p>
      </PosterLink>
      <QuickPlay item={item} />
      <FavoriteButton item={item} onToggle={onToggle} />
    </PosterCard>
  );
}
