import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Hls from "hls.js";

const width = 160;
const height = 90;
const capacity = 12;

function buffered(video, time, margin) {
  const ranges = video.buffered;
  for (let i = 0; i < ranges.length; i++) {
    if (ranges.start(i) <= time && time + margin < ranges.end(i)) return true;
  }
  return false;
}

function show(canvas, image, target, frames) {
  if (!image) return;
  const previous = canvas.nextElementSibling;
  const context = canvas.getContext("2d");
  const fade = !canvas.hidden && previous.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  // If the pointer outruns the fade, pick up only the newest frame at its end.
  if (fade && !previous.hidden) return;
  if (fade) {
    previous.getContext("2d").drawImage(canvas, 0, 0);
    previous.hidden = false;
    const displayed = target.current;
    const animation = previous.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 120,
      easing: "ease-out",
      fill: "forwards",
    });
    animation.onfinish = () => {
      previous.hidden = true;
      animation.cancel();
      if (canvas.isConnected && displayed !== target.current) {
        show(canvas, frames.get(target.current), target, frames);
      }
    };
  }
  context.fillStyle = "#100c14";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0);
  canvas.hidden = false;
}

function capture(video, frames, second) {
  // Recycle the oldest canvas to bound pixel memory even during long drags.
  let image;
  if (frames.size >= capacity) {
    const oldest = frames.keys().next().value;
    image = frames.get(oldest);
    frames.delete(oldest);
  } else {
    image = document.createElement("canvas");
    image.width = width;
    image.height = height;
  }
  const scale = Math.min(width / video.videoWidth, height / video.videoHeight);
  const w = video.videoWidth * scale;
  const h = video.videoHeight * scale;
  const context = image.getContext("2d");
  context.clearRect(0, 0, width, height);
  context.drawImage(video, (width - w) / 2, (height - h) / 2, w, h);
  frames.set(second, image);
  return image;
}

export default function SeekPreview({ src, player, playback, frames, time, position, label }) {
  const [failed, setFailed] = useState(false);
  const frame = useRef(null);
  const canvas = useRef(null);
  const second = Math.floor(time);
  const target = useRef(second);

  useLayoutEffect(() => {
    target.current = second;
    show(canvas.current, frames.get(second), target, frames);
  }, [second, frames]);

  useEffect(() => {
    if (navigator.connection?.saveData) return;
    const video = frame.current;
    let decoder;
    let started = false;
    let warming = false;
    let requested;
    let requestedAt;
    let firstPosition;
    let lastTarget;
    let idleSince;

    function seek(at) {
      requested = at;
      requestedAt = performance.now();
      video.currentTime = at;
    }
    function reveal() {
      if (video.seeking || video.readyState < 2 || !video.videoWidth || requested == null) return;
      const at = requested;
      requested = null;
      if (Math.abs(video.currentTime - at) > 0.5) return;
      const image = capture(video, frames, at);
      // A network seek can outlast many pointer moves. Keep showing completed
      // frames until the latest target is ready, without replacing a cache hit.
      if (at === target.current || (!warming && !frames.has(target.current))) {
        show(canvas.current, image, target, frames);
      }
    }
    function start() {
      started = true;
      firstPosition = target.current;
      if (player.current) {
        decoder = new Hls({
          fLoader: player.current.config.fLoader,
          startPosition: firstPosition,
          startLevel: 0,
          maxBufferLength: 1,
          maxMaxBufferLength: 1,
          backBufferLength: 5,
          enableWorker: false,
        });
        decoder.on(Hls.Events.ERROR, (_, error) => {
          if (error.fatal) {
            decoder.stopLoad();
            clearInterval(poll);
            setFailed(true);
          }
        });
        decoder.loadSource(src);
        decoder.attachMedia(video);
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = src;
      }
    }

    function follow() {
      const at = target.current;
      if (lastTarget !== at) {
        lastTarget = at;
        idleSince = performance.now();
      }
      if (!frames.has(at)) {
        if (!started) return start();
        if (warming) {
          // A user seek must never queue behind speculative decoding.
          warming = false;
          requested = null;
          seek(at);
          decoder.resumeBuffering();
          return;
        }
        // Serialize decoding. Superseding every in-flight seek starves the
        // decoder on long videos. Allow a stalled request to be replaced.
        if (requested != null && performance.now() - requestedAt < 3500) return;
        if (video.readyState >= 1) seek(at);
        return;
      }

      // Speculation only uses bytes already present in the preview decoder.
      // Native HLS cannot pause segment loading independently, so skip it.
      const main = playback.current;
      if (
        !decoder ||
        !main ||
        document.hidden ||
        video.seeking ||
        requested != null ||
        performance.now() - idleSince < 250 ||
        main.seeking ||
        (!main.paused && !buffered(main, main.currentTime, 5))
      )
        return;
      for (const offset of [1, -1, 2, -2, 3, -3]) {
        const next = at + offset;
        if (next < 0 || frames.has(next) || !buffered(video, next, 0.5)) continue;
        if (!warming) decoder.pauseBuffering();
        warming = true;
        seek(next);
        break;
      }
    }
    function initialSeek() {
      seek(decoder ? firstPosition : target.current);
    }
    video.addEventListener("loadedmetadata", initialSeek);
    video.addEventListener("seeked", reveal);
    video.addEventListener("loadeddata", reveal);
    const poll = setInterval(follow, 150);

    return () => {
      clearInterval(poll);
      video.removeEventListener("loadedmetadata", initialSeek);
      video.removeEventListener("seeked", reveal);
      video.removeEventListener("loadeddata", reveal);
      decoder?.destroy();
      video.removeAttribute("src");
      video.load();
    };
  }, [src, player, playback, frames]);

  return (
    <output aria-hidden="true" style={{ "--position": position * 100 + "%" }}>
      <video
        ref={frame}
        muted
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        hidden
        onError={() => setFailed(true)}
      />
      <span>
        <canvas ref={canvas} width={width} height={height} hidden />
        <canvas width={width} height={height} hidden />
        {!failed && !navigator.connection?.saveData && <small>Loading preview…</small>}
      </span>
      {label}
    </output>
  );
}
