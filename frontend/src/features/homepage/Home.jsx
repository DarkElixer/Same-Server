import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PiHeart, PiHeartFill, PiPlayFill, PiTelevisionSimple } from "react-icons/pi";
import styled from "styled-components";
import { getAllCategories, getAllCategoriesChannel } from "../../services/apiIptv";
import { replaceSpecialChars } from "../../util/helper";
import { portal } from "../../constants/servicesConstants";
import { isFavorite, toggleFavorite } from "../../util/favorites";
import { ctaButton, pill } from "../../styles/mixins";
import CatalogState from "../../ui/CatalogState";
import ContinueWatching from "./ContinueWatching";
import MyListPreview from "./MyListPreview";
import VodRow from "./VodRow";
import VodRowSkeleton from "./VodRowSkeleton";

const GENRE_ROW_LIMIT = 5;
const Hero = styled.div`
  position: relative;
  min-height: clamp(30rem, 44vw, 52rem);
  max-width: var(--page-max);
  margin-inline: auto;
  display: flex;
  align-items: flex-end;
  --hero-artwork: ${({ $img }) =>
    $img
      ? `url(${$img}) center/cover no-repeat`
      : "radial-gradient(ellipse at 75% 32%, #342752, transparent 64%), #11101c"};

  @media (max-width: 768px) {
    min-height: 32rem;
  }
`;

const HeroScrim = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(90deg, rgba(7, 7, 15, 0.94) 15%, rgba(7, 7, 15, 0.5) 55%, transparent),
    linear-gradient(to top, rgba(7, 7, 15, 0.92), transparent 70%),
    var(--hero-artwork);
  mask-image: linear-gradient(to bottom, #000 64%, rgba(0, 0, 0, 0.55) 83%, transparent);

  @media (max-width: 768px) {
    background:
      linear-gradient(to top, rgba(7, 7, 15, 0.96), rgba(7, 7, 15, 0.78) 43%, rgba(7, 7, 15, 0.06)),
      var(--hero-artwork);
    mask-image: linear-gradient(to bottom, #000 60%, rgba(0, 0, 0, 0.62) 80%, transparent);
  }
`;

const HeroContent = styled.div`
  position: relative;
  z-index: 1;
  padding: 9rem var(--page-px) 4.4rem;
  max-width: 62rem;
  display: flex;
  flex-direction: column;
  gap: 1.4rem;

  @media (max-width: 768px) {
    padding-block: 8rem 2.8rem;
    gap: 1rem;
  }
`;

const Headline = styled.h1`
  font: 800 clamp(2.6rem, 3vw + 1.6rem, 5.4rem) / 1.05 "Space Grotesk", sans-serif;
  letter-spacing: -0.03em;
  color: #fff;
  overflow-wrap: anywhere;
  text-wrap: balance;
`;

const CtaRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  flex-wrap: wrap;
  margin-top: 0.6rem;
`;

const Cta = styled(Link)`
  ${ctaButton}
  min-height: 4.4rem;
`;

const Pill = styled(Link)`
  ${pill}
  min-height: 4.4rem;
  padding: 1rem 1.4rem;
`;

const PillButton = styled.button`
  ${pill}
  min-height: 4.4rem;
  padding: 1rem 1.4rem;
  border: 1px solid rgba(255, 255, 255, 0.09);
  font-family: inherit;
`;

function HeroSection({ item }) {
  const [favorited, setFavorited] = useState(() => (item ? isFavorite(item.favId) : false));
  if (!item) {
    return (
      <Hero>
        <HeroScrim />
        <HeroContent>
          <Headline>Find something to watch</Headline>
          <CtaRow>
            <Cta to="/vod/categories">Movies &amp; Series</Cta>
            <Pill to="/live/categories"><PiTelevisionSimple aria-hidden="true" /> Live TV</Pill>
          </CtaRow>
        </HeroContent>
      </Hero>
    );
  }

  function handleToggleFavorite() {
    setFavorited(toggleFavorite({ id: item.favId, type: item.type, title: item.title, poster: item.poster, url: item.url }));
  }

  return (
    <Hero $img={item.poster}>
      <HeroScrim />
      <HeroContent>
        <Headline>{item.title}</Headline>
        <CtaRow>
          <Cta to={item.url}>
            <PiPlayFill />
            {item.type === "series" ? "View episodes" : "Play movie"}
          </Cta>
          <PillButton type="button" onClick={handleToggleFavorite}>
            {favorited ? <PiHeartFill /> : <PiHeart />}
            {favorited ? "Remove from My List" : "Save to My List"}
          </PillButton>
        </CtaRow>
      </HeroContent>
    </Hero>
  );
}

function Home() {
  const { data: vodGenres, isLoading: genresLoading } = useQuery({
    queryKey: ["vodCategories"],
    queryFn: () => getAllCategories("vod"),
    staleTime: Infinity,
  });
  const { data: newlyAdded, isError: heroError, refetch: refetchHero } = useQuery({
    queryKey: ["vodRow", "*"],
    queryFn: () => getAllCategoriesChannel("vod", "*", 1),
    staleTime: 30 * 60 * 1000,
  });

  const featured = newlyAdded?.data?.[0];
  const heroItem = featured
    ? {
        title: featured.name,
        type: featured.is_series === "0" ? "movie" : "series",
        poster: featured.screenshot_uri ? `${portal}${featured.screenshot_uri}` : undefined,
        url:
          featured.is_series === "0"
            ? `/movie/play/${replaceSpecialChars(featured.name)}-${featured.id}`
            : `/series/${replaceSpecialChars(featured.name)}-${featured.screenshots}-${featured.id}`,
        favId: `vod-${featured.id}`,
      }
    : null;

  const genreRows = (vodGenres ?? [])
    .filter((genre) => genre.title !== "All")
    .slice(0, GENRE_ROW_LIMIT);

  return (
    <>
      <HeroSection key={heroItem?.favId ?? "browse"} item={heroItem} />
      <ContinueWatching />
      <MyListPreview />
      {heroError ? (
        <CatalogState title="Couldn’t load newly added titles" retry={refetchHero} />
      ) : (
        <VodRow title="Newly Added" categoryId="*" />
      )}
      {genresLoading ? (
        <>
          <VodRowSkeleton count={8} />
          <VodRowSkeleton count={8} />
          <VodRowSkeleton count={8} />
        </>
      ) : (
        genreRows.map((genre) => (
          <VodRow
            key={genre.id}
            title={genre.title}
            categoryId={genre.id}
            viewAllLink={`/vod/categories/${replaceSpecialChars(genre.title)}-${genre.id}`}
          />
        ))
      )}
    </>
  );
}

export async function loader() {
  // Fire-and-forget: warming the server session is not a render dependency, so
  // don't make every homepage navigation wait on a round trip.
  fetch("/authenticate").catch((err) => {
    console.error("[Home loader] Session warm error:", err);
  });
}

export default Home;
