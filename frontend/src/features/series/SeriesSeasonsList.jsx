import { newestEntry } from "./seriesOrder";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useTitleQuery } from "../vod/useTitle";
import { Summary } from "../vod/TitleDetails";
import { getContinueWatching } from "../../util/continueWatching";
import Feature from "../../ui/Feature";
import SeriesSeasonEpisodesList from "./SeriesSeasonEpisodesList";
import { Popover } from "@base-ui/react/popover";
import { PiCaretDownBold, PiCheckBold } from "react-icons/pi";
import { useState } from "react";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { useInfiniteSeriesScrolling } from "./useInfiniteSeriesScrolling";
import { useSeriesPoster } from "./useSeriesPoster";
import { getOrignalNmae } from "../../util/helper";
import { getSeriesOrMovie } from "../../services/apiVod";
import { Footer } from "../../ui/Footer";
import SeriesDropdown, { Trigger, Seasons } from "./SeriesDropdown";
import { BannerSkeleton, ListSkeleton } from "../../ui/PageSkeletons";
import CatalogState from "../../ui/CatalogState";

import { MoreButton } from "../../ui/catalogStyles";

function SeriesSeasonsList() {
  const { query, sortAsc, apply, dockProps } = useListControls("season");
  const navigate = useNavigate();
  const [switching, setSwitching] = useState(false);
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState("name-desc");
  const { seriesName, seasonNo } = useParams();
  const [screenshot, seriesId] = seriesName.split("-").slice(-2);
  const poster = useSeriesPoster(screenshot);
  const seriesTitle = getOrignalNmae(seriesName.slice(0, seriesName.lastIndexOf("-")))
    .toLowerCase()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
  const { ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isFetchNextPageError } =
    useInfiniteSeriesScrolling("series", { movieId: seriesId }, getSeriesOrMovie, { sort });
  const loaded = data?.pages.flatMap((page) => page.data) ?? [];
  const seasons = apply(loaded, (s) => s.name);

  if (!sortAsc) {
    const direction = sort === "name-asc" ? 1 : -1;
    seasons.sort((a, b) => direction * (Number(a.season_number) - Number(b.season_number)));
  }

  const { data: title, isLoading: loadingTitle } = useTitleQuery(seriesId, seriesTitle);
  const root = `/series/${seriesName}`;
  const item = title || { id: `vod-${seriesId}`, title: seriesTitle, type: "series", poster, url: root };
  const resume = getContinueWatching().find((entry) => entry.url.startsWith(root + "/"));
  // Sorting the picker should never change the currently displayed season.
  const { data: newest } = useQuery({
    queryKey: ["seriesPage", seriesId, undefined, 1],
    queryFn: () => getSeriesOrMovie({ movieId: seriesId, page: 1 }),
    enabled: !seasonNo && !resume,
  });
  const latest = newestEntry(newest?.data, "season_number");
  const selected = seasonNo || resume?.url.split("/")[3] ||
    (latest && `season-${latest.season_number}-${latest.id}`);
  const seasonId = selected?.split("-").pop();
  const resumeUrl = resume?.url.startsWith(`${root}/${selected}/`) ? resume.url : undefined;
  const { data: recent } = useQuery({
    queryKey: ["seriesPage", seriesId, seasonId, 1],
    enabled: Boolean(seasonId && !resumeUrl),
    queryFn: () => getSeriesOrMovie({ movieId: seriesId, seasonId, page: 1 }),
  });
  const episode = seasonId && newestEntry(recent?.data, "series_number");
  const play = resumeUrl || (episode && `${root}/${selected}/play/episode-${episode.series_number}-${episode.id}`);
  const playLabel = resumeUrl ? "Resume" : `Play S${selected?.split("-")[1]} E${episode?.series_number}`;

  const seasonLabel = "Season " + selected?.split("-")[1];
  const picker =
    loaded.length > 1 || hasNextPage ? (
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Trigger>
          {seasonLabel}
          <PiCaretDownBold />
        </Trigger>
        <Popover.Portal>
          <Popover.Positioner align="start" sideOffset={6} style={{ zIndex: 3000 }}>
            <Seasons aria-label="Choose season">
              <section>
                <FilterDock {...dockProps} searchPlaceholder="Search seasons" />
                <SeriesDropdown
                  label="Sort seasons"
                  onChange={setSort}
                  value={sort}
                  options={[["name-desc", "Latest season first"], ["name-asc", "Season number"]]}
                />
              </section>
              {seasons.map((season) => {
                const slug = `season-${season.season_number}-${season.id}`;
                return (
                  <Link
                    key={season.id}
                    aria-current={selected === slug ? "page" : undefined}
                    to={`${root}/${slug}`}
                    onClick={async (event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      setOpen(false);
                      setSwitching(true);
                      try {
                        await navigate(`${root}/${slug}`, { preventScrollReset: true });
                      } finally {
                        setSwitching(false);
                      }
                    }}
                  >
                    {season.name} {selected === slug && <PiCheckBold />}
                  </Link>
                );
              })}
              {hasNextPage && (
                <Footer ref={ref}>
                  <MoreButton onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                    {isFetchingNextPage ? "Loading…" : isFetchNextPageError ? "Retry" : "More seasons"}
                  </MoreButton>
                </Footer>
              )}
              {query && !seasons.length && <p>No matching seasons</p>}
            </Seasons>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    ) : (
      <strong>{seasonLabel}</strong>
    );

  return (
    <>
      {loadingTitle && !poster ? <BannerSkeleton /> : (
        <Feature item={item} play={play} label={playLabel} />
      )}
      <Summary item={item}>
        {status === "pending" && !selected && <ListSkeleton label="Loading seasons" />}
        {status === "error" && !data && <CatalogState title="Couldn’t load seasons" retry={refetch} />}
        {selected ? (
          <SeriesSeasonEpisodesList
            key={selected}
            selected={selected}
            series={item}
            poster={item.poster || poster}
            picker={picker}
            switching={switching}
          />
        ) : (
          status === "success" && <CatalogState title="No seasons available" />
        )}
      </Summary>
    </>
  );
}

export default SeriesSeasonsList;
