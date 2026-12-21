import { BackBoundary } from "../../navigation/BackBoundary";
import { useMobileSheet } from "../../ui/useMobileSheet";
import { MobileSheet } from "../../ui/MobileSheet";
import ChoiceMenu from "../../ui/ChoiceMenu";
import SeekPreview from "./SeekPreview";
import { bufferedTrack, vodBufferConfig } from "./vodBuffer";
import { stallTimeout, watchPlayback } from "./playbackWatchdog";
import { createPlaybackCheckpoint } from "./playbackCheckpoint";
import { createLiveRecovery } from "./liveRecovery";
import PlayerSkeleton from "../../ui/PlayerSkeleton";
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useNavigate, useNavigationType } from "react-router-dom";
import Hls from "hls.js";
import styled, { keyframes } from "styled-components";
import { Controls, Header, Transport, IconButton, Bar, Tools, Timeline, BoostPanel } from "./PlayerControls";
import { MAX_VOLUME_BOOST, NORMAL_VOLUME_PERCENT, useVolumeBoost } from "./useVolumeBoost";
import {
  PiPlayFill,
  PiGearSix,
  PiResize,
  PiX,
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
  PiArrowCounterClockwise,
} from "react-icons/pi";

const Settings = styled.dialog`
  margin: auto;
  position: fixed;
  inset: 0;
  height: fit-content;
  width: min(36rem, 92vw);
  max-height: 90dvh;
  overflow: auto;
  padding: 1.6rem;
  border: 1px solid #ffffff24;
  border-radius: 2rem;
  color: white;
  background: #211927;
  font-size: max(16px, 1.65rem);
  pointer-events: auto;
  &[data-sheet-body] {
    position: static;
    width: 100%;
    margin: 0;
    background: transparent;
    border: none;
    border-radius: 0;
    --rose: #f2a4d1;
    label {
      gap: 1.2rem;
      min-height: 5.8rem;
    }
  }
  &::backdrop {
    background: #09061099;
  }
  header,
  label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 52px;
    gap: 1rem;
  }
  header {
    font-weight: 700;
  }
  select,
  > button {
    font: inherit;
    min-height: 44px;
    border: 0;
    border-radius: 1rem;
    padding: 0 1rem;
    background: #3d3044;
    color: white;
    cursor: pointer;
  }
  > button {
    width: 100%;
    margin-top: 1rem;
  }
  > button[aria-expanded="true"] {
    color: #ffacd4;
  }
`;

function PlaybackChoice({ label, options, value, onChange }) {
  const mobile = useMobileSheet();
  if (mobile) return <ChoiceMenu label={label} options={options} value={value} onChange={onChange} />;
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(options[event.target.selectedIndex][0])}
    >
      {options.map(([id, text]) => (
        <option key={id} value={id}>
          {text}
        </option>
      ))}
    </select>
  );
}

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
  container-type: size;
  position: relative;
  width: 100%;
  height: ${({ $fullscreen }) => ($fullscreen ? "100dvh" : "100%")};
  background: #000;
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
    background: #000;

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

const videoModes = {
  Fit: { objectFit: "contain" },
  Fill: { objectFit: "cover" },
  Stretch: { objectFit: "fill" },
  "16:9": { ratio: 16 / 9 },
  "4:3": { ratio: 4 / 3 },
  "21:9": { ratio: 21 / 9 },
};

const aspectModes = Object.keys(videoModes);

const AspectButton = styled(IconButton)`
  align-content: center;
  font-size: 21px;
  > span {
    font-size: 11px;
    font-weight: 600;
    line-height: 14px;
  }
`;

const aspectPreference = "same-server:aspect";

function readAspect() {
  try {
    const saved = localStorage.getItem(aspectPreference);
    if (Object.hasOwn(videoModes, saved)) return saved;
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return "Fit";
}

// Size the entire video, letting the player clip Fill. This keeps the cropped
// edges visible throughout the transition, even when switching modes rapidly.
const Video = styled.video`
  display: block;
  flex: none;
  max-width: none;
  width: 100%;
  height: 100%;
  object-fit: ${({ $mode }) => $mode.objectFit || "fill"};
  ${({ $mode, $sourceRatio }) => {
    const ratio = $mode.ratio || $sourceRatio;
    if (!ratio || $mode.objectFit === "fill") return "";
    const size = $mode.objectFit === "cover" ? "max" : "min";
    return `
      width: ${size}(100%, ${100 * ratio}cqh);
      height: ${size}(100%, ${100 / ratio}cqw);
    `;
  }}
  @media (prefers-reduced-motion: no-preference) {
    &[data-resizing] {
      object-fit: fill;
      transition:
        width 300ms cubic-bezier(0.22, 1, 0.36, 1),
        height 300ms cubic-bezier(0.22, 1, 0.36, 1);
    }
  }
  touch-action: manipulation;
  background: #000;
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

function subscribeToConnection(update) {
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
  };
}

const ReconnectNotice = styled.div`
  position: absolute;
  top: 30%;
  padding: 0.8rem 1.4rem;
  border-radius: 2rem;
  background: #17121cdd;
  color: white;
  font-size: 1.5rem;
  pointer-events: none;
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
  background: #000;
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
    children,
    fullscreenRef,
    aspect,
    setAspect,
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
  ref,
) {
  const mobile = useMobileSheet();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [sourceRatio, setSourceRatio] = useState(null);
  useEffect(() => {
    const video = videoRef.current;
    function measure() {
      if (video.videoWidth && video.videoHeight) setSourceRatio(video.videoWidth / video.videoHeight);
    }
    measure();
    video.addEventListener("resize", measure);
    video.addEventListener("loadedmetadata", measure);
    return () => {
      video.removeEventListener("resize", measure);
      video.removeEventListener("loadedmetadata", measure);
    };
  }, []);
  const hlsRef = useRef(null);
  const lastReportRef = useRef(0);
  const hideTimerRef = useRef(null);
  const pointerType = useRef(null);
  const tapRef = useRef(null);
  const thumbnails = useMemo(() => ({ src, frames: new Map() }), [src]);
  const previewTimeout = useRef(null);
  useEffect(() => () => clearTimeout(previewTimeout.current), []);
  const [dragTime, setDragTime] = useState(null);
  const [preview, setPreview] = useState(null);
  const [speed, setSpeed] = useState(1);

  const [levels, setLevels] = useState([]);
  const [currentLevel, setCurrentLevel] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState("none");
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const { status: boostStatus, percent: boostPercent, prepareBoost, changeBoost } = useVolumeBoost(videoRef);
  const [settings, setSettings] = useState(false);
  const settingsButton = useRef(null);
  const [boostOpen, setBoostOpen] = useState(false);
  const boostId = useId();
  const boostButtonRef = useRef(null);
  const boostSliderRef = useRef(null);
  const [isFullscreenActive, setIsFullscreenActive] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [pipSupported, setPipSupported] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const online = useSyncExternalStore(subscribeToConnection, () => navigator.onLine);
  const [failure, setPlaybackError] = useState(null);
  const unsupported = "This browser cannot play this stream.";
  const playbackError = online || failure === unsupported ? failure : null;
  const [recovery] = useState(createLiveRecovery);
  const [checkpoint] = useState(() => createPlaybackCheckpoint(initialTime, autoPlay));
  const [reconnecting, setReconnecting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const isLive = live || duration === Infinity;

  useImperativeHandle(ref, () => videoRef.current);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      const player = containerRef.current;
      if (
        player?.querySelector("[data-timeline] output") &&
        player.querySelector("[data-timeline] input:hover")
      )
        return;
      if (
        document.documentElement.hasAttribute("data-remote") &&
        !videoRef.current?.paused &&
        player?.contains(document.activeElement) &&
        !player.querySelector("[data-boost], [data-channel-drawer], [role=dialog]") &&
        !document.activeElement.matches("select, input")
      ) {
        document.activeElement.blur();
      }
      if (!videoRef.current?.paused && !player?.querySelector(":focus-visible")) {
        setPreview(null);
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
      const active = Boolean(fullscreenRef.current) && document.fullscreenElement === fullscreenRef.current;
      setIsFullscreenActive(active);

      if (!active) {
        releaseOrientation();
      } else if (screenOrientation?.lock && window.matchMedia("(pointer: coarse)").matches) {
        requestedLandscape = true;
        screenOrientation.lock("landscape").catch(() => {});
      }
    }

    handleFullscreenChange();
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      releaseOrientation();
    };
  }, [fullscreenRef]);

  useEffect(() => {
    return () => {
      clearTimeout(hideTimerRef.current);
      clearTimeout(tapRef.current?.timer);
    };
  }, []);

  const handleSkip = useCallback(
    (seconds) => {
      const video = videoRef.current;
      if (!video || isLive) return;
      const next = Math.max(0, video.currentTime + seconds);
      video.currentTime = Number.isFinite(video.duration) ? Math.min(video.duration, next) : next;
    },
    [isLive],
  );

  const toggleFullscreen = useCallback(() => {
    const frame = fullscreenRef.current;
    if (frame && document.fullscreenElement === frame) {
      document.exitFullscreen().catch(() => {});
    } else if (frame?.requestFullscreen) {
      frame.requestFullscreen().catch(() => {});
    } else {
      videoRef.current?.webkitEnterFullscreen?.();
    }
  }, [fullscreenRef]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.target?.closest?.("[data-mobile-sheet]")) return;
      const mediaKey = e.key?.startsWith("Media") || [10252, 415, 19, 412, 417].includes(e.keyCode);
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        (!mediaKey && document.activeElement?.closest("a, input, select, textarea, [contenteditable]")) ||
        (document.activeElement?.closest("button") &&
          (e.code === "Space" || !containerRef.current?.contains(document.activeElement)))
      ) {
        return;
      }

      const key = e.key;
      const code = e.code;

      let handled = false;

      if (
        key === "MediaPlayPause" ||
        e.keyCode === 10252 ||
        code === "Space" ||
        key === " " ||
        code === "KeyK" ||
        key === "k" ||
        key === "K"
      ) {
        togglePlay();
        handled = true;
      } else if (key === "MediaPlay" || key === "MediaPause" || e.keyCode === 415 || e.keyCode === 19) {
        const play = key === "MediaPlay" || e.keyCode === 415;
        if (videoRef.current?.paused === play) togglePlay();
        handled = true;
      } else if (
        key === "MediaRewind" ||
        key === "MediaFastForward" ||
        e.keyCode === 412 ||
        e.keyCode === 417
      ) {
        handleSkip(key === "MediaRewind" || e.keyCode === 412 ? -10 : 10);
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
  }, [isLive, handleActivity, handleSkip, toggleFullscreen]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    function handlePlay() {
      checkpoint.setPlaying(true);
      setIsPlaying(true);
      scheduleHide();
      onPlay?.();
    }
    function handlePause() {
      if (!video.error && video.readyState) checkpoint.setPlaying(false);
      setIsPlaying(false);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      setShowControls(true);
    }
    function handleTimeUpdate() {
      if (!live && !checkpoint.track(video)) return;
      setCurrentTime(video.currentTime);
      onProgress?.(video.currentTime, video.duration);
      if (!onTimeUpdate) return;
      const now = Date.now();
      if (!video.ended && now - lastReportRef.current < 5000) return;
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

    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("durationchange", handleDurationChange);
    video.addEventListener("volumechange", handleVolumeChange);
    video.addEventListener("waiting", handleWaiting);
    video.addEventListener("playing", handlePlaying);
    return () => {
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("durationchange", handleDurationChange);
      video.removeEventListener("volumechange", handleVolumeChange);
      video.removeEventListener("waiting", handleWaiting);
      video.removeEventListener("playing", handlePlaying);
    };
  }, [onPlay, onTimeUpdate, onProgress, scheduleHide, checkpoint, live]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    setPlaybackError(null);
    setCurrentLevel(-1);
    setBuffered("none");
    setDragTime(null);
    setPreview(null);
    function updateBuffer() {
      if (!live) setBuffered(bufferedTrack(video));
    }

    let disposed = false;
    let interrupted = false;
    // The element remains paused until the initial playlist is available.
    const startupTimer = setTimeout(() => fail("playlistStalled"), stallTimeout);
    const stopWatching = watchPlayback(video, () => fail("playbackStalled"));
    function fail(reason, status) {
      if (disposed || interrupted) return;
      interrupted = true;
      clearTimeout(startupTimer);
      stopWatching();
      setIsBuffering(false);
      if (!live) checkpoint.interrupt(video);
      // Never log signed playlist or segment URLs.
      console.warn("[Player] Playback interrupted", { live, reason, status });
      setReconnecting(true);
      recovery.fail(
        async () => {
          setPlaybackError(null);
          setReconnecting(true);
          const changed = await onRetry?.().catch(() => false);
          if (!disposed && !changed) setReloadKey((key) => key + 1);
        },
        () => {
          setReconnecting(false);
          setPlaybackError(live ? "Couldn’t reconnect to this channel." : "Couldn’t resume playback.");
        },
        window,
      );
    }
    function handleVideoError() {
      fail("video", video.error?.code);
    }
    function handlePlaying() {
      if (interrupted) return;
      checkpoint.restored();
      setReconnecting(false);
      recovery.playing();
    }
    video.addEventListener("error", handleVideoError);
    video.addEventListener("playing", handlePlaying);
    function cleanup() {
      disposed = true;
      clearTimeout(startupTimer);
      stopWatching();
      recovery.clear();
      video.removeEventListener("error", handleVideoError);
      video.removeEventListener("playing", handlePlaying);
    }

    const startTime = live ? 0 : checkpoint.position;
    function handleReady() {
      clearTimeout(startupTimer);
      if (disposed || interrupted) return;
      video.playbackRate = isLive ? 1 : speed;
      if (startTime) video.currentTime = startTime;
      if (live ? autoPlay : checkpoint.playing) {
        video.play().catch(() => {
          if (!disposed && !video.error) {
            checkpoint.restored();
            setReconnecting(false);
            setShowControls(true);
          }
        });
      } else {
        checkpoint.restored();
        setReconnecting(false);
      }
      onReady?.(containerRef.current);
    }

    if (Hls.isSupported()) {
      const isLiveSrc = live;
      const hls = new Hls({
        startPosition: live ? -1 : startTime,
        lowLatencyMode: isLiveSrc,
        ...(live
          ? { maxBufferLength: 12, maxMaxBufferLength: 20, backBufferLength: 30 }
          : vodBufferConfig(Hls.DefaultConfig.loader, navigator)),
        capLevelToPlayerSize: true,
        abrEwmaDefaultEstimate: 500000,
        fragLoadingMaxRetry: 6,
        manifestLoadingMaxRetry: 4,
        levelLoadingMaxRetry: 4,
      });
      hlsRef.current = hls;
      if (!live) {
        hls.on(Hls.Events.FRAG_BUFFERED, updateBuffer);
        hls.on(Hls.Events.BUFFER_FLUSHED, updateBuffer);
      }
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        setLevels(data.levels);
        handleReady();
      });
      hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
        setCurrentLevel(hls.autoLevelEnabled ? -1 : data.level);
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        fail(data.details, data.response?.code);
      });
      return () => {
        cleanup();
        hls.destroy();
        hlsRef.current = null;
      };
    }

    // Safari has native HLS support, no hls.js needed
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      video.addEventListener("progress", updateBuffer);
      video.addEventListener("seeked", updateBuffer);
      video.addEventListener("loadedmetadata", handleReady);
      return () => {
        cleanup();
        video.removeEventListener("progress", updateBuffer);
        video.removeEventListener("seeked", updateBuffer);
        video.removeEventListener("loadedmetadata", handleReady);
      };
    }
    clearTimeout(startupTimer);
    setPlaybackError(unsupported);
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, reloadKey]);

  function handleRetry() {
    recovery.reset();
    setPlaybackError(null);
    setReconnecting(true);
    // Ask the owner for a fresh playback URL first: the old one may have expired.
    Promise.resolve(onRetry?.())
      .catch(() => {})
      .then((changed) => {
        if (!changed) setReloadKey((key) => key + 1);
      });
  }

  function handleLevelChange(value) {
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
    if (dragTime !== null && event.type === "change") {
      const time = Number(event.target.value);
      setDragTime(time);
      setPreview(time / duration);
      return;
    }
    const video = videoRef.current;
    if (video && Number.isFinite(duration) && duration > 0) {
      if (event.type === "change") {
        setPreview(Number(event.target.value) / duration);
        clearTimeout(previewTimeout.current);
        previewTimeout.current = setTimeout(() => setPreview(null), 1200);
      }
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

  function closeSettings() {
    setSettings(false);
    setBoostOpen(false);
    settingsButton.current?.focus();
    handleActivity();
  }

  function handleOverlayClick(event) {
    if (boostOpen) {
      setBoostOpen(false);
      handleActivity();
      return;
    }
    if (pointerType.current !== "touch") {
      togglePlay();
      handleActivity();
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const rotated = containerRef.current.offsetWidth !== Math.round(rect.width);
    const fraction = rotated
      ? (event.clientY - rect.top) / rect.height
      : (event.clientX - rect.left) / rect.width;
    const skip = isLive ? 0 : fraction < 0.35 ? -10 : fraction > 0.65 ? 10 : 0;
    const previous = tapRef.current;
    clearTimeout(previous?.timer);
    tapRef.current = null;
    if (skip && previous?.skip === skip) {
      handleSkip(skip);
      handleActivity();
      return;
    }

    const toggleControls = () => {
      tapRef.current = null;
      if (showControls && !videoRef.current?.paused) setShowControls(false);
      else handleActivity();
    };
    if (skip) tapRef.current = { skip, timer: setTimeout(toggleControls, 250) };
    else toggleControls();
  }

  function fullscreenExit() {
    if (fullscreenRef.current && document.fullscreenElement === fullscreenRef.current) {
      return () => document.exitFullscreen().catch(() => {});
    }
    const video = videoRef.current;
    if (video?.webkitDisplayingFullscreen && video.webkitExitFullscreen) {
      return () => video.webkitExitFullscreen();
    }
    return null;
  }

  function handleBack() {
    const exit = fullscreenExit();
    if (exit) return exit();
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(backTo, { replace: true, viewTransition: true });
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

  const seekTime = dragTime ?? currentTime;
  const progressPct = isLive || !duration ? 0 : (seekTime / duration) * 100;
  const VolumeIcon =
    muted || volume === 0 ? PiSpeakerNoneFill : volume < 0.5 ? PiSpeakerLowFill : PiSpeakerHighFill;

  const waitingForInternet =
    !online && !playbackError && (failure || reconnecting || (isBuffering && isPlaying));
  const settingsContent = (
    <>
      {!isLive && (
        <label>
          Speed
          <PlaybackChoice
            label="Playback speed"
            value={speed}
            onChange={(value) => {
              const rate = Number(value);
              videoRef.current.playbackRate = rate;
              setSpeed(rate);
            }}
            options={[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((rate) => [rate, rate + "×"])}
          />
        </label>
      )}
      {levels.length > 1 && (
        <label>
          Quality
          <PlaybackChoice
            label="Video quality"
            value={currentLevel}
            onChange={handleLevelChange}
            options={[[-1, "Auto"], ...levels.map((level, i) => [i, level.height + "p"])]}
          />
        </label>
      )}
      {boostStatus !== "unsupported" && (
        <IconButton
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
        </IconButton>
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
              <output htmlFor={`${boostId}-slider`} aria-hidden="true">
                {boostPercent}%
              </output>
            </>
          ) : (
            <p role="status">
              {boostStatus === "failed" ? "Volume boost unavailable" : "Starting volume boost…"}
            </p>
          )}
        </BoostPanel>
      )}
    </>
  );
  const visible = settings || showControls || boostOpen || !!playbackError || !!children;
  const player = (
    <PlayerContainer
      as="main"
      data-player
      ref={containerRef}
      $fullscreen={fullscreen}
      $showControls={visible}
      onFocus={handleActivity}
      onPointerMove={(event) => {
        if (event.pointerType === "mouse" && !event.buttons) handleActivity();
      }}
      onPointerUp={scheduleHide}
      onPointerCancel={scheduleHide}
      onBlur={scheduleHide}
    >
      <Video
        ref={videoRef}
        $mode={videoModes[aspect]}
        $sourceRatio={sourceRatio}
        onLoadedData={({ currentTarget }) => {
          if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
            currentTarget.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
          }
        }}
        playsInline
        poster={poster}
        onEnded={onComplete}
        onPointerDown={(event) => {
          pointerType.current = event.pointerType;
        }}
        onClick={handleOverlayClick}
        x-webkit-airplay="allow"
      />
      {!playbackError && !waitingForInternet && !reconnecting && isBuffering && isPlaying && !visible && (
        <BufferingSpinner />
      )}
      {(waitingForInternet || reconnecting) && (
        <ReconnectNotice role="status">
          {waitingForInternet ? "Waiting for internet…" : "Reconnecting…"}
        </ReconnectNotice>
      )}
      {playbackError && (
        <ErrorOverlay role="alert">
          <PiWarningCircleFill />
          <p>{playbackError}</p>
          <RetryButton data-start onClick={handleRetry}>
            <PiArrowClockwise />
            Retry
          </RetryButton>
        </ErrorOverlay>
      )}
      <Controls data-controls $visible={visible}>
        <Header style={playbackError ? { zIndex: 21 } : undefined}>
          <IconButton data-player-back onClick={handleBack} aria-label="Back">
            <PiArrowLeft />
          </IconButton>
          <div>
            {title && <h1 title={title}>{title}</h1>}
            {subtitle && <span>{subtitle}</span>}
          </div>
          {topBarAction}
        </Header>
        {!playbackError && (
          <>
            <Transport data-transport>
              {!isLive && (
                <IconButton onClick={() => handleSkip(-10)} aria-label="Rewind 10 seconds">
                  <PiArrowCounterClockwise />
                  <span>10</span>
                </IconButton>
              )}
              <IconButton data-primary onClick={togglePlay} aria-label={isPlaying ? "Pause" : "Play"}>
                {isPlaying ? <PiPauseFill /> : <PiPlayFill />}
              </IconButton>
              {!isLive && (
                <IconButton onClick={() => handleSkip(10)} aria-label="Forward 10 seconds">
                  <PiArrowClockwise />
                  <span>10</span>
                </IconButton>
              )}
              {isBuffering && isPlaying && <BufferingSpinner />}
            </Transport>
            <Bar
              $visible={visible}
              onPointerDown={() => clearTimeout(hideTimerRef.current)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && boostOpen) {
                  event.preventDefault();
                  setBoostOpen(false);
                  boostButtonRef.current?.focus();
                }
              }}
            >
              {!isLive && (
                <Timeline data-timeline>
                  <span>{formatTime(currentTime)}</span>
                  <div>
                    {visible && preview !== null && duration > 0 && (
                      <SeekPreview
                        key={src}
                        src={src}
                        player={hlsRef}
                        playback={videoRef}
                        frames={thumbnails.frames}
                        position={preview}
                        time={Math.min(preview * duration, Math.max(0, duration - 0.1))}
                        label={formatTime(preview * duration)}
                      />
                    )}
                    <input
                      type="range"
                      aria-label="Seek"
                      aria-valuetext={formatTime(seekTime)}
                      min={0}
                      max={duration || 1}
                      step={1}
                      value={seekTime}
                      disabled={!duration}
                      style={{
                        "--played": `${progressPct}%`,
                        "--loaded": buffered,
                      }}
                      onPointerDown={(event) => {
                        if (!event.isPrimary || event.button !== 0) return;
                        clearTimeout(previewTimeout.current);
                        event.currentTarget.setPointerCapture(event.pointerId);
                        clearTimeout(hideTimerRef.current);
                        setDragTime(currentTime);
                        setPreview(currentTime / duration);
                      }}
                      onPointerMove={(event) => {
                        if (dragTime !== null || event.pointerType === "touch") return;
                        clearTimeout(previewTimeout.current);
                        const rect = event.currentTarget.getBoundingClientRect();
                        const pos =
                          rect.height > rect.width
                            ? (event.clientY - rect.top) / rect.height
                            : (event.clientX - rect.left) / rect.width;
                        setPreview(Math.max(0, Math.min(1, pos)));
                      }}
                      onPointerLeave={() => {
                        if (dragTime === null) {
                          setPreview(null);
                          scheduleHide();
                        }
                      }}
                      onPointerUp={(event) => {
                        if (dragTime !== null && event.isPrimary) handleScrub(event);
                        setDragTime(null);
                        setPreview(null);
                      }}
                      onLostPointerCapture={() => {
                        setDragTime(null);
                        setPreview(null);
                      }}
                      onBlur={() => setPreview(null)}
                      onChange={handleScrub}
                    />
                  </div>
                  <span>−{formatTime(duration - currentTime)}</span>
                </Timeline>
              )}
              <Tools>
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
                  data-volume
                  aria-label="Volume"
                />
                <span data-volume-hint aria-hidden="true" />
                {isLive && <LiveBadge>LIVE</LiveBadge>}
                <div />
                <IconButton
                  ref={settingsButton}
                  aria-label="Playback settings"
                  aria-haspopup="dialog"
                  onClick={() => setSettings(true)}
                >
                  <PiGearSix />
                </IconButton>
                {pipSupported && (
                  <IconButton onClick={togglePiP} aria-label="Picture in picture">
                    <PiPictureInPictureFill />
                  </IconButton>
                )}
                <AspectButton
                  type="button"
                  aria-label={`Switch aspect ratio, currently ${aspect}`}
                  title={`Switch aspect ratio · ${aspect}`}
                  onClick={() => {
                    if (sourceRatio) videoRef.current?.setAttribute("data-resizing", "");
                    setAspect(aspectModes[(aspectModes.indexOf(aspect) + 1) % aspectModes.length]);
                  }}
                >
                  <PiResize aria-hidden="true" />
                  <span aria-live="polite">{aspect}</span>
                </AspectButton>
                <IconButton
                  onClick={toggleFullscreen}
                  aria-label={isFullscreenActive ? "Exit fullscreen" : "Fullscreen"}
                >
                  {isFullscreenActive ? <PiArrowsInSimple /> : <PiArrowsOutSimple />}
                </IconButton>
              </Tools>
              {mobile ? (
                <MobileSheet
                  label="Playback settings"
                  closeLabel="Close settings"
                  open={settings}
                  onOpenChange={(next) => {
                    if (!next) closeSettings();
                  }}
                >
                  <Settings as="div" data-sheet-body="">
                    {settingsContent}
                  </Settings>
                </MobileSheet>
              ) : (
                settings && (
                  <Settings
                    role="dialog"
                    aria-label="Playback settings"
                    ref={(node) => {
                      if (node && !node.hasAttribute("open")) {
                        if (node.showModal) node.showModal();
                        else {
                          node.setAttribute("open", "");
                          node.querySelector("button").focus();
                        }
                      }
                    }}
                    onClose={closeSettings}
                    onKeyDown={(event) => {
                      if (event.key === "Escape" && !boostOpen) {
                        event.preventDefault();
                        closeSettings();
                      }
                    }}
                  >
                    <header>
                      Playback settings
                      <IconButton aria-label="Close settings" onClick={closeSettings}>
                        <PiX />
                      </IconButton>
                    </header>
                    {settingsContent}
                  </Settings>
                )
              )}
            </Bar>
          </>
        )}
      </Controls>
      {children}
    </PlayerContainer>
  );
  return <BackBoundary fallback={fullscreenExit}>{player}</BackBoundary>;
}

const Stream = forwardRef(HlsPlayer);

// Keep the fullscreen target alive while replacing the video and its HLS session.
export default forwardRef(function PlaybackFrame({ loading, streamKey, ...props }, ref) {
  const fullscreenRef = useRef(null);
  const [aspect, setAspect] = useState(readAspect);
  function selectAspect(mode) {
    setAspect(mode);
    try {
      localStorage.setItem(aspectPreference, mode);
    } catch {
      // Keep the selection for this playback session.
    }
  }
  const action = useNavigationType();
  return (
    <FullscreenFrame ref={fullscreenRef} data-stream-switch={action === "REPLACE" || undefined}>
      {loading ? (
        <PlayerSkeleton embedded={props.fullscreen === false} />
      ) : (
        <Stream
          key={streamKey}
          {...props}
          ref={ref}
          fullscreenRef={fullscreenRef}
          aspect={aspect}
          setAspect={selectAspect}
        />
      )}
    </FullscreenFrame>
  );
});
