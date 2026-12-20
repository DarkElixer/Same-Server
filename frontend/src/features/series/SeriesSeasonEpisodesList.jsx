import { getHistory } from "../../util/history";
import EpisodeCredits from "./EpisodeCredits";
import EpisodeArtwork from "./EpisodeArtwork";
import { useEpisodeDetails } from "./useEpisodeDetails";
import { episodeLabel } from "./episodeLabel";
import { episodeOrder, episodeRanges } from "./seriesOrder";
import { MediaList } from "../../ui/MediaRow";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { useInfiniteSeriesScrolling } from "./useInfiniteSeriesScrolling";

import { getSeriesOrMovie } from "../../services/apiVod";
import { Footer } from "../../ui/Footer";
import StyledSelect from "../../ui/Select";
import styled from "styled-components";
import { PiPlayFill } from "react-icons/pi";
import { getProgress } from "../../util/continueWatching";
import { ListSkeleton } from "../../ui/PageSkeletons";
import CatalogState from "../../ui/CatalogState";

import { MoreButton } from "../../ui/catalogStyles";

const Toolbar = styled.fieldset`
  border: none;
  min-width: 0;
  max-width: var(--page-max);
  margin: 2rem auto;
  padding: 0 var(--page-px);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  > div:first-child {
    display: flex;
    align-items: center;
    gap: 1.4rem;
    margin-right: auto;
    font-size: 1.8rem;
  }
  span {
    font-size: 1.4rem;
    color: #bdaec4;
  }
  select {
    min-width: 0;
    font-size: 1.4rem;
    padding-inline: 1.2rem;
  }
  input {
    font-size: 1.4rem;
  }
  > div:last-child {
    width: 24rem;
  }
  @media (max-width: 840px) {
    gap: 1rem;
    > div:first-child {
      width: 100%;
    }
    > div:last-child {
      width: 100%;
      max-width: none;
    }
    select {
      flex: 1 1 0;
      padding-inline: 0.8rem;
    }
    input {
      font-size: 1.6rem;
    }
  }
`;

const Episodes = styled(MediaList)`
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 48rem), 1fr));
  gap: 2rem 3.2rem;
  &[aria-busy="true"] {
    opacity: 0.5;
    pointer-events: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    transition: opacity 160ms ease;
  }
  @media (max-width: 600px) {
    gap: 1.6rem;
  }
`;

const Card = styled(Link)`
  display: flex;
  align-items: center;
  gap: clamp(1.2rem, 1.4vw, 2rem);
  min-width: 0;
  border-radius: 1.2rem;
  padding: 0.8rem;
  margin: -0.8rem;
  @media (prefers-reduced-motion: no-preference) {
    transition: background-color 180ms ease;
    strong, svg { transition: color 180ms ease, background-color 180ms ease; }
    img { transition: opacity 250ms ease, transform 260ms ease-out; }
    &:hover img, &:focus-visible img { transform: scale(1.035); }
  }
  &:hover,
  &:focus-visible {
    background: #f2a4d10d;
    strong {
      color: #ffc3e6;
    }
    svg {
      background: #f2a4d1;
      color: #241b2a;
    }
  }
`;

const Still = styled.div`
  position: relative;
  flex: 0 0 40%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 1.2rem;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 30%;
  }
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(35deg, #0d0815a8, transparent 58%);
  }
  > svg {
    position: absolute;
    z-index: 1;
    bottom: 1rem;
    left: 1rem;
    border-radius: 50%;
    width: clamp(3rem, 3vw, 4rem);
    height: auto;
    aspect-ratio: 1;
    padding: 0.8rem;
    border: 1px solid #ffffff60;
    background: #140b1e99;
    color: white;
  }
  progress {
    position: absolute;
    z-index: 1;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 0.5rem;
    accent-color: #f2a4d1;
  }
`;

const Info = styled.div`
  min-width: 0;
  display: grid;
  gap: 0.6rem;
  line-height: 1.4;
  font-size: 1.35rem;
  color: #c2b6c7;
  small {
    color: #f2a4d1;
    font-size: 1.2rem;
    font-weight: 600;
  }
  strong,
  p {
    margin: 0;
    overflow-wrap: anywhere;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }
  strong {
    font-size: clamp(1.5rem, 1.35vw, 2rem);
    color: #faf6fc;
  }
  @media (max-width: 600px) {
    gap: 0.3rem;
    font-size: 1.2rem;
  }
`;

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function EpisodeCard({ episode, url, poster, season, watched }) {
  const progress = getProgress(url);

  const remaining = progress && Math.ceil((progress.duration - progress.position) / 60);
  const { label, title, dated, date } = episodeLabel(episode);
  const formatted = date && Number.isFinite(Date.parse(date)) ? dateFormat.format(new Date(date)) : null;
  return (
    <Card viewTransition to={url} aria-label={title === label ? label : `${label} · ${title}`}>
      <Still>
        <EpisodeArtwork key={url} episode={episode} poster={poster} />
        <PiPlayFill aria-hidden="true" />
        {progress && <progress aria-label="Watched" value={progress.position} max={progress.duration} />}
      </Still>
      <Info>
        <small>
          Season {season}
          {title !== label && ` · ${label}`}
        </small>
        <strong>{title}</strong>
        {episode.description?.trim() && <p>{episode.description}</p>}
        {watched ? <span>✓ Watched</span> : remaining > 0 ? (
          <span>{remaining} min left</span>
        ) : (
          formatted && (
            <span>
              {!dated && "Added "}
              {formatted}
            </span>
          )
        )}
      </Info>
    </Card>
  );
}

function SeriesSeasonEpisodesList({ selected: seasonNo, picker, switching, poster, series }) {
  const completed = new Set(getHistory().filter(item => item.completed).map(item => item.url));
  const season = Number(seasonNo.split("-")[1]);
  const { sortAsc, apply, dockProps } = useListControls();
  const { seriesName } = useParams();
  const [params, setParams] = useSearchParams();
  const sort = episodeOrder(params);
  const page = Number(params.get("range"));
  const selectedEpisodeRange =
    Number.isSafeInteger(page) && page > 0 ? { start: page, end: page } : { start: 1, end: Infinity };

  // Commit each filter before another control reads the current URL.
  function updateFilters(next) {
    setParams(next, { replace: true, preventScrollReset: true, flushSync: true });
  }

  function setSelectedEpisodeRange(range, order) {
    const next = new URLSearchParams(params);
    if (order) next.delete("sort");
    if ((order ?? sort) === "name-asc") next.set("episodes", "oldest");
    else next.delete("episodes");
    if (range.end === Infinity) next.delete("range");
    else next.set("range", String(range.start));
    updateFilters(next);
  }
  const seasonId = seasonNo.split("-").pop();
  const seriesId = seriesName.split("-").pop();
  const {
    ref,
    data,
    isFetchingNextPage,
    status,
    hasNextPage,
    fetchNextPage,
    refetch,
    isPlaceholderData,
    isFetchNextPageError,
  } = useInfiniteSeriesScrolling("series", { movieId: seriesId, seasonId }, getSeriesOrMovie, {
    sort,
    selectedEpisodeRange,
  });

  const loaded = data?.pages.flatMap((page) => page.data) ?? [];
  const numbers = loaded[0]?.series ?? [];
  const { items: enriched, metadata, tmdbSeason } = useEpisodeDetails(series, season, loaded, numbers);
  const episodes = apply(enriched, (e) =>
    sortAsc && !dockProps.search
      ? e.series_name || e.name || ""
      : [e.series_name, e.name, `Episode ${e.series_number}`].filter(Boolean).join(" "),
  );
  if (!sortAsc) {
    const direction = sort === "name-asc" ? 1 : -1;
    episodes.sort((a, b) => direction * (Number(a.series_number) - Number(b.series_number)));
  }

  const count = numbers.length || Number(data?.pages[0]?.total_items);
  const ranges = episodeRanges(numbers, sort);
  return (
    <>
      <Toolbar disabled={switching}>
        <div>
          {picker}
          {count > 0 && (
            <span>
              {count} {count === 1 ? "episode" : "episodes"}
            </span>
          )}
        </div>
        {ranges.length > 1 && (
          <StyledSelect
            aria-label="Episode range"
            value={page || 0}
            onChange={(event) => {
              const start = Number(event.target.value);
              setSelectedEpisodeRange({ start: start || 1, end: start || Infinity });
            }}
          >
            <option value={0}>All episodes</option>
            {ranges.map((label, i) => (
              <option key={label} value={i + 1}>Ep. {label}</option>
            ))}
          </StyledSelect>
        )}
        <StyledSelect
          aria-label="Sort episodes"
          value={sortAsc ? "az" : sort}
          onChange={(event) => {
            const order = event.target.value;
            if (order === "az") {
              const next = new URLSearchParams(params);
              next.set("sort", "az");
              updateFilters(next);
            } else setSelectedEpisodeRange({ start: 1, end: Infinity }, order);
          }}
        >
          <option value="name-desc">Latest first</option>
          <option value="name-asc">Oldest first</option>
          <option value="az">Title A–Z</option>
        </StyledSelect>
        <FilterDock
          search={dockProps.search}
          onSearchChange={(value) => {
            const next = new URLSearchParams(params);
            if (value) next.set("filter", value);
            else next.delete("filter");
            updateFilters(next);
          }}
          searchPlaceholder="Search episodes"
        />
      </Toolbar>
      {status === "pending" ? (
        <ListSkeleton layout={Episodes} />
      ) : status === "error" && !data ? (
        <CatalogState title="Couldn’t load episodes" retry={refetch} />
      ) : episodes.length === 0 && !hasNextPage ? (
        <CatalogState title={loaded.length ? "No episodes match your search" : "No episodes available"} />
      ) : (
        <Episodes
          key={JSON.stringify([loaded[0]?.id, sortAsc])}
          aria-busy={isPlaceholderData}
          inert={isPlaceholderData}
        >
          {episodes.map((episode) => {
            const url = `/series/${seriesName}/${seasonNo}/play/episode-${episode.series_number}-${episode.id}`;
            return (
              <EpisodeCard watched={completed.has(url)} key={episode.id} episode={episode} url={url} poster={poster} season={season} />
            );
          })}
          {hasNextPage && (
            <Footer ref={ref}>
              <MoreButton type="button" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage
                  ? "Loading episodes…"
                  : isFetchNextPageError
                    ? "Retry loading episodes"
                    : "Load more episodes"}
              </MoreButton>
            </Footer>
          )}
        </Episodes>
      )}
      <EpisodeCredits metadata={metadata} tmdbSeason={tmdbSeason} />
    </>
  );
}

export default SeriesSeasonEpisodesList;
