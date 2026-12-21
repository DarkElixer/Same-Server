import { useCaptureFrame } from "./episodeFrames";
import { playbackPages } from "./seriesOrder";
import { useSeriesPoster } from "./useSeriesPoster";
import { getSeriesLiveLink, getSeriesOrMovie } from "../../services/apiVod";
import { useQuery } from "@tanstack/react-query";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import { MobileSheet } from "../../ui/MobileSheet";
import { useMobileSheet } from "../../ui/useMobileSheet";
import { PiListBullets, PiSkipForwardFill } from "react-icons/pi";
import { glassHi } from "../../styles/mixins";
import "../../styles/player_overlay.css";
import { getProgress, removeProgress, saveProgress } from "../../util/continueWatching";

import HlsPlayer from "../player/HlsPlayer";
import { playbackQueryOptions } from "../player/playbackQuery";
import PlaybackUnavailable from "../../ui/PlaybackUnavailable";
import CompactEpisodeList from "./CompactEpisodeList";

const AUTOPLAY_SECONDS = 10;

const NextEpisodeButton = styled.button`
  ${glassHi}
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-shrink: 0;
  justify-content: center;
  min-width: 4.4rem;
  min-height: 4.4rem;
  color: ${({ theme }) => theme.colors.text};
  padding: 0.9rem 1.6rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: 1.3rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.accentSoft};
  }

  @media (max-width: 600px) {
    span {
      display: none;
    }
    padding: 0.9rem;
  }
`;

function SeriesPlayer() {
  const { seriesName, seasonNo, episodeNo } = useParams();
  const location = useLocation();
  // Both are tied to the episode path so they reset when the next episode loads.
  const [remaining, setRemaining] = useState({ path: null, seconds: AUTOPLAY_SECONDS + 1 });
  const [dismissedPath, setDismissedPath] = useState(null);
  const [playerElement, setPlayerElement] = useState(null);
  const [selection, selectPage] = useState(null);

  const mobile = useMobileSheet();
  const [episodesOpen, setEpisodesOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement));
  useEffect(() => {
    function syncFullscreen() {
      setFullscreen(Boolean(document.fullscreenElement));
      setEpisodesOpen(false);
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);
  const episodeSheet = mobile && fullscreen;

  const navigate = useNavigate();

  const seriesArray = seriesName.split("-");
  const seriesIdFromURL = seriesArray.pop();
  const poster = useSeriesPoster(seriesArray.pop());
  const displaySeriesName = seriesArray.join(" ").replace(/%20/g, " ");

  const seasonIdFromURL = seasonNo.split("-").pop();
  const episodeIdFromURL = episodeNo.split("-").pop();
  const seriesNoFromURL = episodeNo.split("-")[1];

  const seasonArray = seasonNo.split("-");
  seasonArray.pop(); // Remove ID
  const displaySeasonName = seasonArray.join(" ").replace(/%20/g, " ");

  const episodeArray = episodeNo.split("-");
  const episodeNumber = episodeArray[1];

  const resumeKey = location.pathname;
  const episodeTitle = `${displaySeriesName} - ${displaySeasonName} Episode ${episodeNumber}`;
  const savedProgress = getProgress(resumeKey);

  const {
    data: seriesLink,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["seriesLink", { seriesIdFromURL, episodeIdFromURL, seasonIdFromURL, seriesNoFromURL }],
    queryFn: () =>
      getSeriesLiveLink({
        movieId: seriesIdFromURL,
        seasonId: seasonIdFromURL,
        episodeId: episodeIdFromURL,
        seriesNo: seriesNoFromURL,
      }),
    ...playbackQueryOptions,
  });

  useCaptureFrame(playerElement, episodeIdFromURL, seriesLink);

  // Share pages with details and with Up Next, including page one.
  const episodePage = (number) => ({
    queryKey: ["seriesPage", seriesIdFromURL, seasonIdFromURL, number],
    queryFn: () =>
      getSeriesOrMovie({
        movieId: seriesIdFromURL,
        seasonId: seasonIdFromURL,
        page: number,
        total_items: 14,
        sortType: "name-desc",
      }),
    enabled: Boolean(number),
  });
  const { data: seasonData } = useQuery(episodePage(1));
  const numbers = seasonData?.data?.[0]?.series ?? [];
  const { playingPage, nextPage, nextNumber } = playbackPages(numbers, seriesNoFromURL);
  const page = selection?.path === resumeKey ? selection.page : (playingPage ?? 1);
  const {
    data: currentPageData,
    isLoading: isPageLoading,
    isError: pageFailed,
    refetch: retryPage,
  } = useQuery(episodePage(page));
  const { data: nextPageData } = useQuery(episodePage(nextPage));
  const nextEpisode = nextPageData?.data?.find((ep) => String(ep.series_number) === String(nextNumber));
  const nextEpisodeId = nextEpisode?.id;

  const handleNextEpisode = () => {
    if (nextEpisode) {
      const nextEpisodeUrl = `/series/${seriesName}/${seasonNo}/play/episode-${nextEpisode.series_number}-${nextEpisode.id}`;
      selectPage(null);
      navigate(nextEpisodeUrl, { replace: true, viewTransition: true, preventScrollReset: true });
    }
  };

  const handleCancelAutoPlay = () => setDismissedPath(resumeKey);

  // Up Next appears for the last AUTOPLAY_SECONDS of the video and plays on when it ends.
  const countdown = remaining.path === resumeKey ? remaining.seconds : AUTOPLAY_SECONDS + 1;
  const isAutoPlayActive =
    Boolean(nextEpisode) && dismissedPath !== resumeKey && countdown <= AUTOPLAY_SECONDS;

  const handleProgress = (position, duration) => {
    const left = Number.isFinite(duration) ? Math.ceil(duration - position) : AUTOPLAY_SECONDS + 1;
    // Clamp so state only changes once per second inside the window.
    const seconds = Math.min(Math.max(left, 0), AUTOPLAY_SECONDS + 1);
    setRemaining((previous) =>
      previous.path === resumeKey && previous.seconds === seconds ? previous : { path: resumeKey, seconds },
    );
  };

  const handleVideoComplete = () => {
    removeProgress(resumeKey);
    if (isAutoPlayActive) handleNextEpisode();
  };

  useEffect(() => {
    if (!isAutoPlayActive || nextEpisodeId == null || !playerElement) return;
    const previousFocus = playerElement.ownerDocument.activeElement;
    const cancelButton = playerElement.querySelector(".autoplay-cancel-btn");
    cancelButton?.focus();
    return () => {
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [isAutoPlayActive, nextEpisodeId, playerElement]);

  const seasonUrl = `/series/${seriesName}/${seasonNo}`;
  if (!isLoading && !seriesLink)
    return (
      <PlaybackUnavailable
        title="Couldn’t open this episode"
        retry={refetch}
        backTo={seasonUrl}
        backLabel="Back to episodes"
      />
    );

  // Render Overlay Content via Portal
  const renderOverlays = () => {
    if (!playerElement) return null;

    return createPortal(
      <>
        {/* Auto Play Overlay */}
        {isAutoPlayActive && nextEpisode && (
          <div className="autoplay-overlay">
            <div
              className="autoplay-content"
              role="dialog"
              aria-labelledby="autoplay-header autoplay-title"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  handleCancelAutoPlay();
                } else if (event.key === "Tab") {
                  const [playButton, cancelButton] = event.currentTarget.querySelectorAll("button");
                  if (event.target === (event.shiftKey ? playButton : cancelButton)) {
                    event.preventDefault();
                    (event.shiftKey ? cancelButton : playButton).focus();
                  }
                }
              }}
            >
              <div id="autoplay-header" className="autoplay-header">
                Up next
              </div>
              <h2 id="autoplay-title" className="autoplay-title">
                Episode {nextEpisode.series_number}
              </h2>
              <div
                className="autoplay-timer-container"
                role="timer"
                aria-label={`${countdown} seconds until the next episode`}
              >
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <circle className="autoplay-timer-circle-bg" cx="20" cy="20" r="18" />
                  <circle
                    className="autoplay-timer-circle"
                    cx="20"
                    cy="20"
                    r="18"
                    pathLength="100"
                    strokeDasharray="100"
                    strokeDashoffset={(1 - countdown / AUTOPLAY_SECONDS) * 100}
                  />
                </svg>
                <span className="autoplay-seconds" aria-hidden="true">
                  {countdown}
                </span>
              </div>

              <div className="autoplay-actions">
                <button type="button" className="autoplay-play-btn" onClick={handleNextEpisode}>
                  Play Now
                </button>
                <button type="button" className="autoplay-cancel-btn" onClick={handleCancelAutoPlay}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </>,
      playerElement,
    );
  };

  const episodeList = (
    <CompactEpisodeList
      onSelect={episodeSheet ? () => setEpisodesOpen(false) : undefined}
      episodes={currentPageData?.data}
      currentEpisodeId={episodeIdFromURL}
      seriesName={seriesName}
      seasonNo={seasonNo}
      poster={poster}
      numbers={seasonData?.data?.[0]?.series ?? currentPageData?.data?.[0]?.series ?? []}
      playingNumber={episodeNumber}
      page={page}
      setPage={(page) => selectPage({ path: resumeKey, page })}
      retry={pageFailed ? retryPage : null}
      isPageLoading={isPageLoading}
    />
  );

  return (
    <div className="player-page-container">
      <div className="player-wrapper">
        <div className="player">
          <HlsPlayer
            loading={isLoading}
            streamKey={resumeKey}
            src={`/vod/proxy/master.m3u8?url=${encodeURIComponent(seriesLink)}`}
            onRetry={async () => {
              const result = await refetch();
              return !result.isError && result.data !== seriesLink;
            }}
            backTo={seasonUrl}
            poster={poster}
            title={displaySeriesName}
            subtitle={`${displaySeasonName} • Episode ${episodeNumber}`}
            topBarAction={
              <>
                {episodeSheet && (
                  <MobileSheet
                    label="Episodes"
                    open={episodesOpen}
                    onOpenChange={(open) => {
                      if (open) selectPage(null);
                      setEpisodesOpen(open);
                    }}
                    trigger={
                      <NextEpisodeButton type="button" aria-label="Episodes">
                        <PiListBullets />
                        <span>Episodes</span>
                      </NextEpisodeButton>
                    }
                  >
                    {episodeList}
                  </MobileSheet>
                )}
                {nextEpisode && (
                  <NextEpisodeButton type="button" aria-label="Next episode" onClick={handleNextEpisode}>
                    <span>Next Episode</span>
                    <PiSkipForwardFill />
                  </NextEpisodeButton>
                )}
              </>
            }
            autoPlay
            fullscreen={false}
            initialTime={savedProgress?.position}
            onTimeUpdate={(position, duration) =>
              saveProgress({
                url: resumeKey,
                position,
                duration,
                title: episodeTitle,
                poster,
                type: "series",
              })
            }
            onComplete={handleVideoComplete}
            onProgress={handleProgress}
            onReady={setPlayerElement}
          />
        </div>

        {renderOverlays()}
      </div>

      {!episodeSheet && episodeList}
    </div>
  );
}

export default SeriesPlayer;
