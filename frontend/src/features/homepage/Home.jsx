import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PiHeart, PiHeartFill, PiPlayFill, PiTelevisionSimple } from "react-icons/pi";
import styled from "styled-components";
import { getAllCategories, getAllCategoriesChannel, getProfile } from "../../services/apiIptv";
import { replaceSpecialChars } from "../../util/helper";
import { portal } from "../../constants/servicesConstants";
import { isFavorite, toggleFavorite } from "../../util/favorites";
import { ctaButton, pill } from "../../styles/mixins";
import CatalogState from "../../ui/CatalogState";
import ContinueWatching from "./ContinueWatching";
import MyListPreview from "./MyListPreview";
import TrendingHindi from "./TrendingHindi";
import VodRow from "./VodRow";
import VodRowSkeleton from "./VodRowSkeleton";

const GENRE_ROW_LIMIT = 5;
const HINDI_CATEGORY_PATTERN = /hindi/i;
const Hero = styled.div`
  position: relative;
  margin-top: calc(-1 * (var(--app-header-height) + env(safe-area-inset-top, 0px)));
  min-height: max(46rem, 100vh);
  min-height: max(46rem, 100svh);
  display: flex;
  align-items: flex-end;
  overflow: hidden;
  --hero-artwork: ${({ $img }) =>
    $img
      ? `url(${$img}) center/cover no-repeat`
      : "radial-gradient(ellipse at 72% 28%, #3a1d22, transparent 58%), #111"};


`;

const HeroScrim = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(90deg, rgba(7, 7, 15, 0.98) 5%, rgba(7, 7, 15, 0.74) 36%, rgba(7, 7, 15, 0.12) 76%),
    linear-gradient(to top, rgba(7, 7, 15, 0.98), transparent 66%),
    var(--hero-artwork);
  mask-image: linear-gradient(to bottom, #000 68%, rgba(0, 0, 0, 0.72) 88%, transparent);

  @media (max-width: 768px) {
    background:
      linear-gradient(to top, rgba(7, 7, 15, 0.98), rgba(7, 7, 15, 0.68) 48%, rgba(7, 7, 15, 0.16)),
      var(--hero-artwork);
    mask-image: linear-gradient(to bottom, #000 62%, rgba(0, 0, 0, 0.72) 88%, transparent);
  }
`;

const HeroContent = styled.div`
  position: relative;
  z-index: 1;
  width: min(100%, var(--page-max));
  margin-inline: auto;
  padding: 10rem var(--page-px) 7rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.6rem;
  animation: heroReveal 700ms cubic-bezier(0.16, 1, 0.3, 1) both;

  @keyframes heroReveal {
    from { opacity: 0; transform: translateY(1.6rem); }
    to { opacity: 1; transform: translateY(0); }
  }

  @media (max-width: 768px) {
    /* bottom clears the floating tab bar (8.8rem) so the CTAs stay tappable */
    padding-block: 9rem calc(11.6rem + env(safe-area-inset-bottom, 0px));
    gap: 1.2rem;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const HeroEyebrow = styled.p`
  color: #ef4444;
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
`;

const HeroMeta = styled.p`
  color: rgba(255, 255, 255, 0.72);
  font-size: 1.3rem;
  font-weight: 600;
`;

const ExpiryTag = styled.span`
  ${pill}
  padding: 0.5rem 1.2rem;
  font-size: 1.2rem;
  font-weight: 700;
  color: ${({ $soon }) => ($soon ? "#fca5a5" : "rgba(255, 255, 255, 0.85)")};
`;

function Expiry() {
  const { data } = useQuery({ queryKey: ["profile"], queryFn: getProfile, staleTime: 60 * 60 * 1000 });
  const date = data?.expiry ? new Date(data.expiry) : null;
  if (!date || isNaN(date)) return null; // portal may send free text like "Unlimited"
  const days = Math.ceil((date - Date.now()) / 86400000);
  const label = days < 0 ? "Expired" : `Expires ${date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`;
  return <ExpiryTag $soon={days <= 7}>{label}</ExpiryTag>;
}

const Headline = styled.h1`
  max-width: 68rem;
  font: 800 clamp(3.4rem, 5vw + 1.2rem, 7.2rem) / 0.98 "Space Grotesk", sans-serif;
  letter-spacing: -0.055em;
  color: #fff;
  overflow-wrap: anywhere;
  text-wrap: balance;
`;

const HeroDescription = styled.p`
  max-width: 46rem;
  color: rgba(255, 255, 255, 0.78);
  font-size: clamp(1.4rem, 0.5vw + 1.15rem, 1.7rem);
  line-height: 1.55;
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
  min-height: 4.6rem;
  padding-inline: 2.4rem;
  background: #fff;
  box-shadow: 0 1.2rem 3.2rem rgba(0, 0, 0, 0.28);

  &:hover {
    background: #f4f1ef;
    box-shadow: 0 1.6rem 3.8rem rgba(0, 0, 0, 0.4);
  }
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
          <Expiry />
          <HeroEyebrow>Same-Server picks</HeroEyebrow>
          <Headline>Find something to watch</Headline>
          <HeroDescription>Settle in for your next movie, series, or live moment.</HeroDescription>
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
        <Expiry />
        <HeroEyebrow>Featured tonight</HeroEyebrow>
        <Headline>{item.title}</Headline>
        <HeroMeta>{item.type === "series" ? "Series" : "Movie"} · Newly added</HeroMeta>
        <HeroDescription>A fresh pick from your library, ready when you are.</HeroDescription>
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

  const hindiGenres = (vodGenres ?? []).filter(
    (genre) => genre.title !== "All" && HINDI_CATEGORY_PATTERN.test(genre.title)
  );
  const genreRows = hindiGenres.slice(0, GENRE_ROW_LIMIT);

  return (
    <>
      <HeroSection key={heroItem?.favId ?? "browse"} item={heroItem} />
      <TrendingHindi categories={hindiGenres} />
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
