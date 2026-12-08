import { portal } from "../../constants/servicesConstants";
import { preLen } from "../../util/helper";
import { getSeriesLiveLink, getSeriesOrMovie } from "../../services/apiVod";
import { useQuery } from "@tanstack/react-query";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import { PiSkipForwardFill } from "react-icons/pi";
import { glassHi } from "../../styles/mixins";
import "../../styles/player_overlay.css";
import {
  getProgress,
  removeProgress,
  saveProgress,
} from "../../util/continueWatching";

import HlsPlayer from "../player/HlsPlayer";
import { playbackQueryOptions } from "../player/playbackQuery";
import PlaybackUnavailable from "../../ui/PlaybackUnavailable";
import PlayerSkeleton from "../../ui/PlayerSkeleton";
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
  const [selectedEpisodeRange, setSelectedEpisodeRange] = useState({
    start: 1,
    end: 1,
  });

  const navigate = useNavigate();

  const seriesArray = seriesName.split("-");
  const seriesIdFromURL = seriesArray.pop();
  const screenshotsId = seriesArray.pop();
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

  const { data: seriesLink, isLoading, refetch } = useQuery({
    queryKey: [
      "seriesLink",
      { seriesIdFromURL, episodeIdFromURL, seasonIdFromURL, seriesNoFromURL },
    ],
    queryFn: () =>
      getSeriesLiveLink({
        movieId: seriesIdFromURL,
        seasonId: seasonIdFromURL,
        episodeId: episodeIdFromURL,
        seriesNo: seriesNoFromURL,
      }),
    ...playbackQueryOptions,
  });

  // Fetch all episodes for this season to find the next one
  const { data: seasonData } = useQuery({
    queryKey: ["seasonEpisodes", { seriesIdFromURL, seasonIdFromURL }],
    queryFn: () =>
      getSeriesOrMovie({
        movieId: seriesIdFromURL,
        seasonId: seasonIdFromURL,
        total_items: 2000, // Fetch large number to ensure we get the series list
        sortType: "name-desc",
        page: 1,
      }),
    staleTime: Infinity,
  });

  // Calculate initial page based on current episode
  useEffect(() => {
    if (seasonData?.data?.[0]?.series) {
      const allSeriesNumbers = seasonData.data[0].series;
      const currentIndex = allSeriesNumbers.findIndex(
        (num) => String(num) === String(seriesNoFromURL)
      );

      if (currentIndex !== -1) {
        const initialPage = Math.floor(currentIndex / 14) + 1;
        setSelectedEpisodeRange({ start: initialPage, end: initialPage });
      }
    }
  }, [seasonData, seriesNoFromURL]);

  // Fetch episodes for the current selected page
  const { data: currentPageData, isLoading: isPageLoading } = useQuery({
    queryKey: [
      "currentPageEpisodes",
      {
        seriesIdFromURL,
        seasonIdFromURL,
        page: selectedEpisodeRange.start,
      },
    ],
    queryFn: () =>
      getSeriesOrMovie({
        movieId: seriesIdFromURL,
        seasonId: seasonIdFromURL,
        page: selectedEpisodeRange.start,
        total_items: 14,
        sortType: "name-desc",
      }),
    enabled: !!selectedEpisodeRange.start,
    staleTime: Infinity,
  });

  // Determine which page the next episode is on
  const nextEpisodePageInfo = (() => {
    if (!seasonData?.data?.[0]?.series) return null;

    // Series array contains all available series NUMBERS (e.g., ["179", "178" ... "1"])
    const allSeriesNumbers = seasonData.data[0].series;

    // Find index of current series number
    const currentIndex = allSeriesNumbers.findIndex(
      (num) => String(num) === String(seriesNoFromURL)
    );

    if (currentIndex !== -1) {
      if (currentIndex > 0) {
        // Since array is descending, the next episode is at the previous index
        const nextIndex = currentIndex - 1;
        const nextSeriesNumber = allSeriesNumbers[nextIndex];

        // Calculate page number (1-based, 14 items per page)
        const nextPage = Math.floor(nextIndex / 14) + 1;

        return { number: nextSeriesNumber, page: nextPage };
      }
    }
    return null;
  })();

  // Fetch data for the page containing the next episode
  const { data: nextPageData } = useQuery({
    queryKey: [
      "nextEpisodePage",
      { seriesIdFromURL, seasonIdFromURL, page: nextEpisodePageInfo?.page },
    ],
    queryFn: () =>
      getSeriesOrMovie({
        movieId: seriesIdFromURL,
        seasonId: seasonIdFromURL,
        sortType: "name-desc",
        page: nextEpisodePageInfo?.page,
        total_items: 14,
      }),
    enabled: !!nextEpisodePageInfo?.page,
    staleTime: Infinity,
    keepPreviousData: true,
  });

  // Extract Final ID from the fetched page
  const nextEpisode = (() => {
    if (!nextEpisodePageInfo || !nextPageData?.data) return null;

    const targetNumber = String(nextEpisodePageInfo.number);
    const episode = nextPageData.data.find(
      (ep) => String(ep.series_number) === targetNumber
    );

    if (episode) {
      return { id: episode.id, number: episode.series_number };
    }
    return null;
  })();
  const nextEpisodeId = nextEpisode?.id;

  const handleNextEpisode = () => {
    if (nextEpisode) {
      const nextEpisodeUrl = `/series/${seriesName}/${seasonNo}/play/episode-${nextEpisode.number}-${nextEpisode.id}`;
      navigate(nextEpisodeUrl, { replace: true });
    }
  };

  const handleCancelAutoPlay = () => setDismissedPath(resumeKey);

  // Up Next appears for the last AUTOPLAY_SECONDS of the video and plays on when it ends.
  const countdown = remaining.path === resumeKey ? remaining.seconds : AUTOPLAY_SECONDS + 1;
  const isAutoPlayActive = Boolean(nextEpisode) && dismissedPath !== resumeKey && countdown <= AUTOPLAY_SECONDS;

  const handleProgress = (position, duration) => {
    const left = Number.isFinite(duration) ? Math.ceil(duration - position) : AUTOPLAY_SECONDS + 1;
    // Clamp so state only changes once per second inside the window.
    setRemaining({ path: resumeKey, seconds: Math.min(Math.max(left, 0), AUTOPLAY_SECONDS + 1) });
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
  if (!isLoading && !seriesLink) return <PlaybackUnavailable title="Couldn’t open this episode" retry={refetch} backTo={seasonUrl} backLabel="Back to episodes" />;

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
              <div id="autoplay-header" className="autoplay-header">Up next</div>
              <h2 id="autoplay-title" className="autoplay-title">Episode {nextEpisode.number}</h2>
              <div className="autoplay-timer-container" role="timer" aria-label={`${countdown} seconds until the next episode`}>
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
                <span className="autoplay-seconds" aria-hidden="true">{countdown}</span>
              </div>

              <div className="autoplay-actions">
                <button
                  type="button"
                  className="autoplay-play-btn"
                  onClick={handleNextEpisode}
                >
                  Play Now
                </button>
                <button
                  type="button"
                  className="autoplay-cancel-btn"
                  onClick={handleCancelAutoPlay}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </>,
      playerElement
    );
  };

  return (
    <div className="player-page-container">
      <div className="player-wrapper">
        <div className="player">
          {isLoading ? <PlayerSkeleton embedded /> : (
          <HlsPlayer
            src={`/vod/proxy/master.m3u8?url=${encodeURIComponent(seriesLink)}`}
            onRetry={refetch}
            backTo={seasonUrl}
            poster={`${portal}/stalker_portal/screenshots/${preLen(screenshotsId)}`}
            title={displaySeriesName}
            subtitle={`${displaySeasonName} • Episode ${episodeNumber}`}
            topBarAction={
              nextEpisode && (
                <NextEpisodeButton type="button" aria-label="Next episode" onClick={handleNextEpisode}>
                  <span>Next Episode</span>
                  <PiSkipForwardFill />
                </NextEpisodeButton>
              )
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
                poster: `${portal}/stalker_portal/screenshots/${preLen(screenshotsId)}`,
                type: "series",
              })
            }
            onComplete={handleVideoComplete}
            onProgress={handleProgress}
            onReady={setPlayerElement}
          />
          )}
        </div>

        {renderOverlays()}
      </div>

      <CompactEpisodeList
        episodes={currentPageData?.data}
        currentEpisodeId={episodeIdFromURL}
        seriesName={seriesName}
        seasonNo={seasonNo}
        screenshotsId={screenshotsId}
        allSeasonData={seasonData}
        selectedEpisodeRange={selectedEpisodeRange}
        setSelectedEpisodeRange={setSelectedEpisodeRange}
        isPageLoading={isPageLoading}
      />
    </div>
  );
}

export default SeriesPlayer;
