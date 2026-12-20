import { getProgress } from "../../util/continueWatching";
import { getHistory } from "../../util/history";
import EpisodeCredits from "./EpisodeCredits";
import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Shape } from "../../ui/PageSkeletons";
import StyledSelect from "../../ui/Select";
import { getOrignalNmae } from "../../util/helper";
import { useTitle } from "../vod/useTitle";
import EpisodeArtwork from "./EpisodeArtwork";
import { episodeLabel } from "./episodeLabel";
import { episodeRanges, playbackPages } from "./seriesOrder";
import { useEpisodeDetails } from "./useEpisodeDetails";

function CompactEpisodeList({
  episodes = [],
  currentEpisodeId,
  seriesName,
  seasonNo,
  poster,
  numbers,
  playingNumber,
  page,
  setPage,
  retry,
  isPageLoading,
}) {
  const watched = new Set(
    getHistory()
      .filter((item) => item.completed)
      .map((item) => item.url),
  );
  const season = Number(seasonNo.split("-")[1]);
  const seriesId = seriesName.split("-").pop();
  const title = getOrignalNmae(seriesName.slice(0, seriesName.lastIndexOf("-")))
    .toLowerCase()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
  const record = useTitle(seriesId, title);
  const series = record || { title, type: "series" };
  const { items, metadata, tmdbSeason } = useEpisodeDetails(series, season, episodes, numbers);
  items.sort((a, b) => Number(b.series_number) - Number(a.series_number));

  const ranges = episodeRanges(numbers, "name-desc");
  const { playingPage } = playbackPages(numbers, playingNumber);
  const list = useRef(null);
  const jumpToPlaying = useRef(false);

  useLayoutEffect(() => {
    if (!list.current || isPageLoading) return;
    list.current.scrollTop = 0;
    if (jumpToPlaying.current || playingPage === page) {
      const shouldFocus = jumpToPlaying.current;
      jumpToPlaying.current = false;
      const active = list.current.querySelector("[aria-current]");
      if (shouldFocus) active?.focus({ preventScroll: true });
      if (active) {
        const area = list.current.getBoundingClientRect();
        const row = active.getBoundingClientRect();
        if (row.bottom > area.bottom) {
          list.current.scrollTop = row.top - area.top - (area.height - row.height) / 2;
        }
      }
    }
  }, [page, playingPage, currentEpisodeId, isPageLoading]);

  if (!retry && !isPageLoading && !items.length && !numbers.length) return null;

  return (
    <aside ref={list} className="compact-episode-list-container" aria-label="Season episodes">
      <div className="episode-navigation">
        <div className="compact-list-header">
          <h2 className="compact-list-title">Episodes</h2>
          {playingPage > 0 && playingPage !== page && (
            <button
              onClick={() => {
                jumpToPlaying.current = true;
                setPage(playingPage);
              }}
            >
              Playing · E{playingNumber}
            </button>
          )}
        </div>
        {ranges.length > 1 && (
          <div className="compact-pagination">
            <StyledSelect
              aria-label="Episode range"
              value={page}
              onChange={(e) => setPage(Number(e.target.value))}
            >
              {ranges.map((label, index) => (
                <option key={index} value={index + 1}>
                  {index === 0 ? "Latest · " : ""}Ep. {label}
                </option>
              ))}
            </StyledSelect>
          </div>
        )}
      </div>
      <div className="compact-episode-grid" aria-busy={isPageLoading}>
        {retry && <button onClick={() => retry()}>Retry loading episodes</button>}
        {isPageLoading &&
          Array.from({ length: 5 }, (_, i) => <Shape key={i} $height="8rem" aria-hidden="true" />)}
        {items.map((episode) => {
          const isCurrent = String(episode.id) === String(currentEpisodeId);
          const episodeUrl = `/series/${seriesName}/${seasonNo}/play/episode-${episode.series_number}-${episode.id}`;
          const progress = getProgress(episodeUrl);
          const { label, title } = episodeLabel(episode);

          return (
            <Link
              key={episode.id}
              to={episodeUrl}
              replace
              viewTransition={!isCurrent}
              preventScrollReset
              aria-current={isCurrent ? "page" : undefined}
              className={`compact-episode-item ${isCurrent ? "active" : ""}`}
            >
              <div className="compact-episode-thumb">
                <EpisodeArtwork episode={episode} poster={series.poster || poster} />
                {isCurrent && <div className="now-playing-badge">Playing</div>}
              </div>
              <div className="compact-episode-info">
                <span className="compact-episode-number">
                  Season {season}
                  {title !== label && ` · ${label}`}
                </span>
                <span className="compact-episode-name" title={title}>
                  {title}
                </span>
                {!isCurrent &&
                  (progress ? (
                    <small>{Math.ceil((progress.duration - progress.position) / 60)} min left</small>
                  ) : (
                    watched.has(episodeUrl) && <small>✓ Watched</small>
                  ))}
              </div>
            </Link>
          );
        })}
      </div>
      <EpisodeCredits metadata={metadata} tmdbSeason={tmdbSeason} />
    </aside>
  );
}

export default CompactEpisodeList;
