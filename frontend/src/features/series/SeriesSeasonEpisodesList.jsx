import Artwork from "../../ui/Artwork";
import { MediaList } from "../../ui/MediaRow";
import { portal } from "../../constants/servicesConstants";
import { episodeNumbering } from "./episodeNumbering";
import { useTmdb } from "../vod/useTmdb";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "../../services/apiIptv";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { useInfiniteSeriesScrolling } from "./useInfiniteSeriesScrolling";

import Image from "../../ui/Image";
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
    background: transparent;
    border: none;
    font-size: 1.4rem;
  }
  > div:last-child {
    width: 24rem;
  }
  @media (max-width: 840px) {
    gap: 0.4rem;
    > div:first-child {
      width: 100%;
    }
    > div:last-child {
      width: 100%;
      max-width: none;
    }
    select {
      padding: 0 0.4rem;
    }
  }
`;

const Episodes = styled(MediaList)`
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 48rem), 1fr));
  gap: 2.4rem 3.2rem;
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
  &:hover,
  &:focus-visible {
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

function EpisodeCard({ episode, url, poster, season }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const progress = getProgress(url);
  const remaining = progress && Math.ceil((progress.duration - progress.position) / 60);
  const label = `Episode ${episode.series_number}`;
  const name = episode.series_name?.trim() || episode.name?.replace(/^episode\s*\d+\b[. :–-]*/i, "").trim();
  const dated = /^\d{4}-\d{2}-\d{2}$/.test(name);
  const title = !dated && name ? name : label;
  const date = dated ? name : episode.date_add?.slice(0, 10);
  const formatted = date && Number.isFinite(Date.parse(date)) ? dateFormat.format(new Date(date)) : null;
  const still = episode.screenshot_uri;
  const src = still && (/^https?:\/\//i.test(still) ? still : portal + still);
  return (
    <Card viewTransition to={url} aria-label={title === label ? label : `${label} · ${title}`}>
      <Still>
        <Artwork key={url} src={episode.tmdbStill} loading="lazy">
          {src && src !== failedSrc && src !== poster ? (
            <img alt="" loading="lazy" src={src} onError={() => setFailedSrc(src)} />
          ) : (
            <Image src={poster} />
          )}
        </Artwork>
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
        {remaining > 0 ? (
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

const Credits = styled.aside`
  margin: 2rem auto;
  max-width: var(--page-max);
  padding: 0 var(--page-px);
  font-size: 1.3rem;
  line-height: 1.5;
  color: #c2b6c7;
  img {
    width: 9rem;
    vertical-align: middle;
    margin-right: 1rem;
  }
`;

function SeriesSeasonEpisodesList({ selected: seasonNo, picker, switching, poster, series }) {
  const season = Number(seasonNo.split("-")[1]);
  const { title, year } = series;
  const { sortAsc, apply, dockProps } = useListControls();
  const { seriesName } = useParams();
  const [params, setParams] = useSearchParams();
  const sort = params.get("episodes") === "latest" ? "name-desc" : "name-asc";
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
    if ((order ?? sort) === "name-desc") next.set("episodes", "latest");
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
  const show = useTmdb(series, true);
  const continuous = season > 1 && numbers.length > 0 && numbers.every((n) => Number(n) > 1);
  const { season: tmdbSeason, offset } = episodeNumbering(season, numbers, show);
  const { data: metadata } = useQuery({
    queryKey: ["tmdb-season", title, year, tmdbSeason],
    enabled:
      Boolean(title) &&
      Number.isInteger(season) &&
      (season <= 1 || loaded.length > 0) &&
      (!continuous || show !== undefined),
    staleTime: 30 * 60 * 1000,
    retry: 1,
    queryFn: async ({ signal }) => {
      const result = await fetchWithAuth("/vod/season-metadata", { title, year, season: tmdbSeason }, signal);
      if (result.status === "fail") throw new Error("Episode metadata unavailable");
      return result.data ?? null;
    },
  });
  const enriched = loaded.map((episode) => {
    const details = metadata?.episodes?.[Number(episode.series_number) - offset];
    if (!details) return episode;
    return {
      ...episode,
      series_name: details.title || episode.series_name,
      description: details.description || episode.description,
      tmdbStill: details.still,
    };
  });
  const episodes = apply(enriched, (e) =>
    sortAsc && !dockProps.search
      ? e.series_name || e.name || ""
      : [e.series_name, e.name, `Episode ${e.series_number}`].filter(Boolean).join(" "),
  );
  if (sort === "name-asc" && !sortAsc)
    episodes.sort((first, second) => Number(first.series_number) - Number(second.series_number));

  const count = numbers.length || Number(data?.pages[0]?.total_items);
  const groups = Math.ceil(numbers.length / 14);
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
        {groups > 1 && (
          <StyledSelect
            aria-label="Episode range"
            value={page || 0}
            onChange={(event) => {
              const start = Number(event.target.value);
              setSelectedEpisodeRange({ start: start || 1, end: start || Infinity });
            }}
          >
            <option value={0}>All episodes</option>
            {Array.from({ length: groups }, (_, i) => {
              const offset = (sort === "name-asc" ? groups - i - 1 : i) * 14;
              const group = numbers.slice(offset, offset + 14);
              return (
                <option key={i} value={i + 1}>
                  Ep. {Math.min(...group)}
                  {group.length > 1 && `–${Math.max(...group)}`}
                </option>
              );
            })}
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
          <option value="name-asc">Oldest first</option>
          <option value="name-desc">Latest first</option>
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
      {status === "pending" || isPlaceholderData ? (
        <ListSkeleton layout={Episodes} />
      ) : status === "error" && !data ? (
        <CatalogState title="Couldn’t load episodes" retry={refetch} />
      ) : episodes.length === 0 && !hasNextPage ? (
        <CatalogState title={loaded.length ? "No episodes match your search" : "No episodes available"} />
      ) : (
        <Episodes>
          {episodes.map((episode) => {
            const url = `/series/${seriesName}/${seasonNo}/play/episode-${episode.series_number}-${episode.id}`;
            return (
              <EpisodeCard key={episode.id} episode={episode} url={url} poster={poster} season={season} />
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
      {metadata?.id && (
        <Credits aria-label="Episode credits">
          <a href={`https://www.themoviedb.org/tv/${metadata.id}/season/${tmdbSeason}`}>
            <img
              alt="TMDB"
              src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
            />
          </a>
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </Credits>
      )}
    </>
  );
}

export default SeriesSeasonEpisodesList;
