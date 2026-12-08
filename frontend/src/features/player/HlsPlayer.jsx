import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import Hls from "hls.js";
import styled, { keyframes } from "styled-components";
import { glassHi } from "../../styles/mixins";
import { MAX_VOLUME_BOOST, NORMAL_VOLUME_PERCENT, useVolumeBoost } from "./useVolumeBoost";
import {
  PiPlayFill,
  PiPauseFill,
  PiSpeakerHighFill,
  PiSpeakerLowFill,
  PiSpeakerNoneFill,
  PiArrowsOutSimple,
  PiArrowsInSimple,
  PiPictureInPictureFill,
  PiArrowLeft,
  PiWarningCircleFill,
  PiArrowClockwise,
  PiRewindFill,
  PiFastForwardFill,
} from "react-icons/pi";

const HIDE_DELAY = 3000;

function formatTime(seconds) {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

const PlayerContainer = styled.div`
  position: relative;
  width: 100%;
  height: ${({ $fullscreen }) => ($fullscreen ? "100dvh" : "100%")};
  background: ${({ theme }) => theme.colors.background};
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: ${({ $showControls }) => ($showControls ? "default" : "none")};

  @media (max-width: 900px) {
    min-height: ${({ $fullscreen }) => ($fullscreen ? "100dvh" : "25rem")};
  }
`;

const FullscreenFrame = styled.div`
  display: contents;

  &:fullscreen {
    display: block;
    background: ${({ theme }) => theme.colors.background};

    > ${PlayerContainer} {
      height: 100%;
      min-height: 0;
    }
  }

  /* Cover WebViews that leave the viewport in portrait during fullscreen. */
  @media (pointer: coarse) and (orientation: portrait) {
    &:fullscreen > ${PlayerContainer} {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 100dvh;
      height: 100dvw;
      transform: translate(-50%, -50%) rotate(90deg);
    }
  }
`;

const Video = styled.video`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: ${({ theme }) => theme.colors.background};
`;

const ControlsOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.8) 0%,
    rgba(0, 0, 0, 0.4) 35%,
    transparent 65%
  );
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: ${({ $visible }) => ($visible ? "auto" : "none")};
  transition: opacity 0.25s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Bar = styled.div`
  ${glassHi}
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  margin: 0 max(1.6rem, env(safe-area-inset-right)) max(1.6rem, env(safe-area-inset-bottom)) max(1.6rem, env(safe-area-inset-left));
  padding: 1.6rem 2rem;
  border-radius: ${({ theme }) => theme.radii.lg};

  @media (max-width: 600px) {
    margin: 0 max(0.8rem, env(safe-area-inset-right)) max(0.8rem, env(safe-area-inset-bottom)) max(0.8rem, env(safe-area-inset-left));
    padding: 0.5rem 0.8rem;
    gap: 0.4rem;
  }
`;

const ScrubTrack = styled.div`
  position: relative;
  height: 0.5rem;
  margin: 1.75rem 0.7rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: rgba(255, 255, 255, 0.16);
  cursor: pointer;
  &:focus-within {
    outline: 2px solid ${({ theme }) => theme.colors.accentSoft};
    outline-offset: 5px;
  }

  @media (max-width: 600px) {
    margin: 1rem 0.7rem;
  }
`;

const ScrubInput = styled.input`
  position: absolute;
  top: 50%;
  left: -0.7rem;
  width: calc(100% + 1.4rem);
  height: 4rem;
  transform: translateY(-50%);
  opacity: 0;
  cursor: pointer;

  &:disabled {
    cursor: default;
  }
`;

const ScrubFill = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  border-radius: inherit;
  width: ${({ $pct }) => $pct}%;
  background: ${({ $variant, theme }) =>
    $variant === "buffered" ? "rgba(255, 255, 255, 0.4)" : theme.colors.gradientBar};
`;

const ScrubThumb = styled.div`
  position: absolute;
  top: 50%;
  left: ${({ $pct }) => $pct}%;
  transform: translate(-50%, -50%);
  width: 1.3rem;
  height: 1.3rem;
  border-radius: ${({ theme }) => theme.radii.circle};
  background: #fff;
  box-shadow: none;
`;

const ButtonsRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex-wrap: wrap;
  color: ${({ theme }) => theme.colors.text};

  @media (max-width: 600px) {
    gap: 0;
    flex-wrap: nowrap;
  }
`;

const IconButton = styled.button`
  background: none;
  border: none;
  color: inherit;
  font-size: 2.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 4.4rem;
  min-height: 4.4rem;
  cursor: pointer;
  line-height: 0;

  &:hover {
    color: ${({ theme }) => theme.colors.accentSoft};
  }

  @media (max-width: 600px) {
    font-size: 1.8rem;
    min-width: 3.4rem;
    min-height: 3.4rem;
  }
`;

const TimeText = styled.span`
  font-size: 1.3rem;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;

  @media (max-width: 600px) {
    font-size: 1.1rem;
    margin-left: 0.4rem;
  }
`;

const Spacer = styled.div`
  flex: 1;
`;

const VolumeGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;

  input[type="range"] {
    width: 8rem;
    accent-color: ${({ theme }) => theme.colors.accentSoft};
  }

  @media (max-width: 900px) {
    input[type="range"] {
      display: none;
    }
  }
`;

const BoostButton = styled(IconButton)`
  padding-inline: 0.6rem;
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.2;

  &[aria-expanded="true"] {
    color: ${({ theme }) => theme.colors.accentSoft};
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }

  @media (max-width: 600px) {
    font-size: 1.1rem;
    min-width: 0;
  }
`;

const BoostPanel = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) 4ch;
  align-items: center;
  gap: 0.8rem;
  min-height: 4.4rem;
  width: min(100%, 34rem);
  color: ${({ theme }) => theme.colors.text};
  font-size: 1.35rem;

  input {
    width: 100%;
    height: 4.4rem;
    accent-color: ${({ theme }) => theme.colors.accentSoft};
  }

  output {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  p {
    grid-column: 1 / -1;
  }
`;

const QualitySelect = styled.select`
  background: rgba(255, 255, 255, 0.08);
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: 1.3rem;
  padding: 0.3rem 0.5rem;
  min-height: 4.4rem;
  cursor: pointer;
`;

const TopOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 5;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: 2.4rem 2.6rem;
  background: linear-gradient(
    to bottom,
    rgba(5, 5, 11, 0.75) 0%,
    rgba(5, 5, 11, 0.35) 50%,
    transparent 100%
  );
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: ${({ $visible }) => ($visible ? "auto" : "none")};
  transition: opacity 0.25s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  @media (max-width: 600px) {
    padding: max(0.8rem, env(safe-area-inset-top)) max(0.8rem, env(safe-area-inset-right)) 0.8rem max(0.8rem, env(safe-area-inset-left));
  }
`;

const TitleGroup = styled.div`
  ${glassHi}
  display: flex;
  align-items: center;
  gap: 1.2rem;
  min-width: 0;
  padding: 0.3rem 1.2rem 0.3rem 0.3rem;
  border-radius: ${({ theme }) => theme.radii.pill};

  @media (max-width: 600px) {
    gap: 0.8rem;
    padding-right: 0.9rem;
  }
`;

const BackButton = styled.button`
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.09);
  color: white;
  width: 4.4rem;
  height: 4.4rem;
  border-radius: ${({ theme }) => theme.radii.circle};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.7rem;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.16);
  }

  @media (max-width: 600px) {
    width: 3.4rem;
    height: 3.4rem;
    font-size: 1.5rem;
  }
`;

const TitleText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;

  h1 {
    font-family: "Inter", sans-serif;
    font-size: 1.6rem;
    font-weight: 700;
    color: white;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span {
    font-size: 1.25rem;
    color: ${({ theme }) => theme.colors.muted};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (max-width: 600px) {
    h1 {
      font-size: 1.4rem;
    }
    span {
      font-size: 1.1rem;
    }
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const BufferingSpinner = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 5rem;
  height: 5rem;
  margin-top: -2.5rem;
  margin-left: -2.5rem;
  border-radius: ${({ theme }) => theme.radii.circle};
  border: 0.4rem solid rgba(255, 255, 255, 0.25);
  border-top-color: ${({ theme }) => theme.colors.accent};
  animation: ${spin} 0.8s linear infinite;
  pointer-events: none;
`;

const CenterButton = styled.button`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 6.4rem;
  height: 6.4rem;
  border-radius: ${({ theme }) => theme.radii.circle};
  border: none;
  background: rgba(0, 0, 0, 0.45);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.8rem;
  cursor: pointer;

  &:hover {
    background: rgba(0, 0, 0, 0.6);
  }

  @media (max-width: 600px) {
    width: 5rem;
    height: 5rem;
    font-size: 2.2rem;
  }
`;

const ErrorOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.2rem;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  text-align: center;
  padding: 2rem;

  svg {
    font-size: 4rem;
    color: ${({ theme }) => theme.colors.danger};
  }
`;

const RetryButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.textOnLight};
  border: none;
  padding: 0.8rem 1.8rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: 1.4rem;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
  }
`;

const livePulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
`;

const LiveBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(239, 68, 68, 0.18);
  border: 1px solid rgba(248, 113, 113, 0.4);
  color: #fca5a5;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  padding: 0.4rem 0.9rem;
  border-radius: ${({ theme }) => theme.radii.pill};

  &::before {
    content: "";
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.live};
    animation: ${livePulse} 1.6s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation: none;
    }
  }
`;

function HlsPlayer(
  {
    src,
    poster,
    title,
    subtitle,
    topBarAction,
    backTo = "/",
    live = false,
    autoPlay = true,
    fullscreen = true,
    initialTime,
    onComplete,
    onPlay,
    onReady,
    onTimeUpdate,
    onProgress,
    onRetry,
  },
  ref
) {
  const navigate = useNavigate();
  const fullscreenRef = useRef(null);
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const lastReportRef = useRef(0);
  const hideTimerRef = useRef(null);
  const barPressRef = useRef(false);

  const [levels, setLevels] = useState([]);
  const [currentLevel, setCurrentLevel] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const { status: boostStatus, percent: boostPercent, prepareBoost, changeBoost } = useVolumeBoost(videoRef);
  const [boostOpen, setBoostOpen] = useState(false);
  const boostId = useId();
  const boostButtonRef = useRef(null);
  const boostSliderRef = useRef(null);
  const [isFullscreenActive, setIsFullscreenActive] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [pipSupported, setPipSupported] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [playbackError, setPlaybackError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const isLive = live || duration === Infinity;

  useImperativeHandle(ref, () => videoRef.current);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (!videoRef.current?.paused && !containerRef.current?.querySelector(":focus-visible")) {
        setShowControls(false);
      }
    }, HIDE_DELAY);
  }, []);

  const handleActivity = useCallback(() => {
    setShowControls(true);
    scheduleHide();
  }, [scheduleHide]);

  useEffect(() => {
    if (boostOpen && boostStatus === "ready") boostSliderRef.current?.focus();
  }, [boostOpen, boostStatus]);

  useEffect(() => {
    setPipSupported(document.pictureInPictureEnabled);
  }, []);

  useEffect(() => {
    const screenOrientation = window.screen.orientation;
    let requestedLandscape = false;

    function releaseOrientation() {
      if (!requestedLandscape) return;
      requestedLandscape = false;
      screenOrientation.unlock?.();
    }

    function handleFullscreenChange() {
      const active = Boolean(fullscreenRef.current) &&
        document.fullscreenElement === fullscreenRef.current;
      setIsFullscreenActive(active);

      if (!active) {
        releaseOrientation();
      } else if (screenOrientation?.lock && window.matchMedia("(pointer: coarse)").matches) {
        requestedLandscape = true;
        screenOrientation.lock("landscape").catch(() => {});
      }
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      releaseOrientation();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  const handleSkip = useCallback((seconds) => {
    const video = videoRef.current;
    if (!video || isLive) return;
    const next = Math.max(0, video.currentTime + seconds);
    video.currentTime = Number.isFinite(video.duration) ? Math.min(video.duration, next) : next;
  }, [isLive]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey ||
        document.activeElement?.closest("a, button, input, select, textarea, [contenteditable]")) {
        return;
      }

      const key = e.key;
      const code = e.code;

      let handled = false;

      if (code === "Space" || key === " " || code === "KeyK" || key === "k" || key === "K") {
        togglePlay();
        handled = true;
      } else if (code === "ArrowLeft" || code === "KeyJ" || key === "j" || key === "J") {
        if (!isLive) {
          handleSkip(-10);
        }
        handled = true;
      } else if (code === "ArrowRight" || code === "KeyL" || key === "l" || key === "L") {
        if (!isLive) {
          handleSkip(10);
        }
        handled = true;
      } else if (code === "ArrowUp") {
        changeVolume(0.1);
        handled = true;
      } else if (code === "ArrowDown") {
        changeVolume(-0.1);
        handled = true;
      } else if (code === "KeyM" || key === "m" || key === "M") {
        toggleMute();
        handled = true;
      } else if (code === "KeyF" || key === "f" || key === "F") {
        toggleFullscreen();
        handled = true;
      }

      if (handled) {
        e.preventDefault();
        handleActivity();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLive, handleActivity, handleSkip]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    function handlePlay() {
      setIsPlaying(true);
      scheduleHide();
      onPlay?.();
    }
    function handlePause() {
      setIsPlaying(false);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      setShowControls(true);
    }
    function handleTimeUpdate() {
      setCurrentTime(video.currentTime);
      if (video.buffered.length > 0) {
        setBuffered(video.buffered.end(video.buffered.length - 1));
      }
      onProgress?.(video.currentTime, video.duration);
      if (!onTimeUpdate) return;
      const now = Date.now();
      if (now - lastReportRef.current < 5000) return;
      lastReportRef.current = now;
      onTimeUpdate(video.currentTime, video.duration);
    }
    function handleDurationChange() {
      setDuration(video.duration);
    }
    function handleVolumeChange() {
      setVolume(video.volume);
      setMuted(video.muted);
    }
    function handleWaiting() {
      setIsBuffering(true);
    }
    function handlePlaying() {
      setIsBuffering(false);
    }
    function handleVideoError() {
      setIsBuffering(false);
      setPlaybackError("Playback failed.");
    }

    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("durationchange", handleDurationChange);
    video.addEventListener("volumechange", handleVolumeChange);
    video.addEventListener("waiting", handleWaiting);
    video.addEventListener("playing", handlePlaying);
    video.addEventListener("error", handleVideoError);
    return () => {
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("durationchange", handleDurationChange);
      video.removeEventListener("volumechange", handleVolumeChange);
      video.removeEventListener("waiting", handleWaiting);
      video.removeEventListener("playing", handlePlaying);
      video.removeEventListener("error", handleVideoError);
    };
  }, [onPlay, onTimeUpdate, onProgress, scheduleHide]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    setPlaybackError(null);

    function handleReady() {
      if (initialTime) video.currentTime = initialTime;
      if (autoPlay) video.play().catch(() => {});
      onReady?.(containerRef.current);
    }

    if (Hls.isSupported()) {
      const isLiveSrc = src.includes("live");
      const hls = new Hls({
        lowLatencyMode: isLiveSrc,
        maxBufferLength: isLiveSrc ? 12 : 30,
        maxMaxBufferLength: isLiveSrc ? 20 : 60,
        backBufferLength: 30,
        capLevelToPlayerSize: true,
        abrEwmaDefaultEstimate: 500000,
        fragLoadingMaxRetry: 6,
        manifestLoadingMaxRetry: 4,
        levelLoadingMaxRetry: 4,
      });
      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        setLevels(data.levels);
        handleReady();
      });
      hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
        setCurrentLevel(data.level);
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        setIsBuffering(false);
        setPlaybackError("Playback failed.");
      });
      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    }

    // Safari has native HLS support, no hls.js needed
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      video.addEventListener("loadedmetadata", handleReady);
      return () => video.removeEventListener("loadedmetadata", handleReady);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, reloadKey]);

  function handleRetry() {
    setPlaybackError(null);
    // Ask the owner for a fresh playback URL first: the old one may have expired.
    Promise.resolve(onRetry?.())
      .catch(() => {})
      .finally(() => setReloadKey((key) => key + 1));
  }

  function handleLevelChange(e) {
    const value = Number(e.target.value);
    if (hlsRef.current) hlsRef.current.currentLevel = value;
    setCurrentLevel(value);
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  function changeVolume(delta) {
    const video = videoRef.current;
    if (!video) return;
    const newVol = Math.min(1, Math.max(0, video.volume + delta));
    video.volume = newVol;
    if (newVol > 0 && video.muted) {
      video.muted = false;
    }
  }

  function handleScrub(event) {
    const video = videoRef.current;
    if (video && Number.isFinite(duration) && duration > 0) {
      video.currentTime = Number(event.target.value);
      setCurrentTime(video.currentTime);
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
  }

  function handleVolumeInput(e) {
    const video = videoRef.current;
    if (!video) return;
    const value = Number(e.target.value);
    video.volume = value;
    video.muted = value === 0;
  }

  function toggleFullscreen() {
    const frame = fullscreenRef.current;
    if (frame && document.fullscreenElement === frame) {
      document.exitFullscreen().catch(() => {});
    } else if (frame?.requestFullscreen) {
      frame.requestFullscreen().catch(() => {});
    } else {
      videoRef.current?.webkitEnterFullscreen?.();
    }
  }

  // A drag that starts on the seek bar but ends outside it clicks the overlay; that must not toggle play.
  function handleBarPointerDown() {
    barPressRef.current = true;
    window.addEventListener("pointerup", () => setTimeout(() => (barPressRef.current = false), 0), { once: true });
  }

  function handleOverlayClick() {
    if (barPressRef.current) return;
    if (boostOpen) setBoostOpen(false);
    else togglePlay();
  }

  function handleBack() {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(backTo, { replace: true });
  }

  function togglePiP() {
    const video = videoRef.current;
    if (!video) return;
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture().catch(() => {});
    } else {
      video.requestPictureInPicture().catch(() => {});
    }
  }

  const bufferedPct = isLive || !duration ? 0 : (buffered / duration) * 100;
  const progressPct = isLive || !duration ? 0 : (currentTime / duration) * 100;
  const VolumeIcon =
    muted || volume === 0
      ? PiSpeakerNoneFill
      : volume < 0.5
      ? PiSpeakerLowFill
      : PiSpeakerHighFill;

  return (
    <FullscreenFrame ref={fullscreenRef}>
      <PlayerContainer
        as="main"
        ref={containerRef}
        $fullscreen={fullscreen}
        $showControls={showControls || boostOpen}
        onFocus={handleActivity}
        onMouseMove={handleActivity}
        onTouchStart={handleActivity}
      >
        <Video
          ref={videoRef}
          playsInline
          poster={poster}
          onEnded={onComplete}
          onClick={togglePlay}
          x-webkit-airplay="allow"
        />
        {!playbackError && !isPlaying && (
          <CenterButton onClick={togglePlay} aria-label="Play">
            <PiPlayFill />
          </CenterButton>
        )}
        {!playbackError && isBuffering && isPlaying && <BufferingSpinner />}
        {playbackError && (
          <ErrorOverlay role="alert">
            <PiWarningCircleFill />
            <p>{playbackError}</p>
            <RetryButton onClick={handleRetry}>
              <PiArrowClockwise />
              Retry
            </RetryButton>
          </ErrorOverlay>
        )}
        <TopOverlay $visible={showControls}>
          <TitleGroup>
            <BackButton onClick={handleBack} aria-label="Back">
              <PiArrowLeft />
            </BackButton>
            {(title || subtitle) && (
              <TitleText>
                {title && <h1>{title}</h1>}
                {subtitle && <span>{subtitle}</span>}
              </TitleText>
            )}
          </TitleGroup>
          {topBarAction}
        </TopOverlay>
        <ControlsOverlay $visible={showControls || boostOpen} onClick={handleOverlayClick}>
          <Bar
            onPointerDown={handleBarPointerDown}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Escape" && boostOpen) {
                event.preventDefault();
                setBoostOpen(false);
                boostButtonRef.current?.focus();
              }
            }}
          >
            {!isLive && (
              <ScrubTrack>
                <ScrubFill $variant="buffered" $pct={bufferedPct} />
                <ScrubFill $variant="progress" $pct={progressPct} />
                <ScrubThumb $pct={progressPct} />
                <ScrubInput
                  type="range"
                  aria-label="Seek"
                  aria-valuetext={formatTime(currentTime)}
                  min={0}
                  max={duration || 1}
                  step={1}
                  value={currentTime}
                  disabled={!duration}
                  onChange={handleScrub}
                />
              </ScrubTrack>
            )}
            {boostOpen && (
              <BoostPanel id={boostId}>
                {boostStatus === "ready" ? (
                  <>
                    <label htmlFor={`${boostId}-slider`}>Volume boost</label>
                    <input
                      ref={boostSliderRef}
                      id={`${boostId}-slider`}
                      type="range"
                      min={NORMAL_VOLUME_PERCENT}
                      max={MAX_VOLUME_BOOST}
                      step={5}
                      value={boostPercent}
                      aria-valuetext={`${boostPercent}%`}
                      onChange={(event) => changeBoost(event.target.valueAsNumber)}
                    />
                    <output htmlFor={`${boostId}-slider`} aria-hidden="true">{boostPercent}%</output>
                  </>
                ) : (
                  <p role="status">{boostStatus === "failed" ? "Volume boost unavailable" : "Starting volume boost…"}</p>
                )}
              </BoostPanel>
            )}
            <ButtonsRow>
              {!isLive && (
                <IconButton onClick={() => handleSkip(-10)} aria-label="Rewind 10 seconds">
                  <PiRewindFill />
                </IconButton>
              )}
              <IconButton onClick={togglePlay} aria-label={isPlaying ? "Pause" : "Play"}>
                {isPlaying ? <PiPauseFill /> : <PiPlayFill />}
              </IconButton>
              {!isLive && (
                <IconButton onClick={() => handleSkip(10)} aria-label="Forward 10 seconds">
                  <PiFastForwardFill />
                </IconButton>
              )}
              <VolumeGroup>
                <IconButton onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
                  <VolumeIcon />
                </IconButton>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={muted ? 0 : volume}
                  onChange={handleVolumeInput}
                  aria-label="Volume"
                />
                {boostStatus !== "unsupported" && (
                  <BoostButton
                    ref={boostButtonRef}
                    type="button"
                    aria-label="Volume boost settings"
                    aria-controls={boostOpen ? boostId : undefined}
                    aria-expanded={boostOpen}
                    onClick={() => {
                      if (!boostOpen) prepareBoost();
                      setBoostOpen(!boostOpen);
                    }}
                  >
                    {boostPercent > NORMAL_VOLUME_PERCENT ? `${boostPercent}%` : "Boost"}
                  </BoostButton>
                )}
              </VolumeGroup>
              {isLive ? (
                <LiveBadge>Live</LiveBadge>
              ) : (
                <TimeText>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </TimeText>
              )}
              <Spacer />
              {levels.length > 1 && (
                <QualitySelect aria-label="Video quality" value={currentLevel} onChange={handleLevelChange}>
                  <option value={-1}>Auto</option>
                  {levels.map((level, i) => (
                    <option key={i} value={i}>
                      {level.height}p
                    </option>
                  ))}
                </QualitySelect>
              )}
              {pipSupported && (
                <IconButton onClick={togglePiP} aria-label="Picture in picture">
                  <PiPictureInPictureFill />
                </IconButton>
              )}
              <IconButton
                onClick={toggleFullscreen}
                aria-label={isFullscreenActive ? "Exit fullscreen" : "Fullscreen"}
              >
                {isFullscreenActive ? <PiArrowsInSimple /> : <PiArrowsOutSimple />}
              </IconButton>
            </ButtonsRow>
          </Bar>
        </ControlsOverlay>
      </PlayerContainer>
    </FullscreenFrame>
  );
}

export default forwardRef(HlsPlayer);
