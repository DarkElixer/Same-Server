import { useEffect, useSyncExternalStore } from "react";

// Keep at most 48 small JPEGs for the current tab. No video fetches or disk writes.
const frames = new Map();
const listeners = new Set();
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useEpisodeFrame(id) {
  return useSyncExternalStore(subscribe, () => frames.get(String(id)));
}

export function useCaptureFrame(player, id, src) {
  useEffect(() => {
    const video = player?.querySelector("video");
    const key = String(id);
    if (!video || !src || !id || frames.has(key)) return;
    let disposed = false;
    function capture() {
      if (
        video.paused ||
        video.seeking ||
        video.readyState < 3 ||
        !video.videoWidth ||
        video.currentTime < Math.min(45, video.duration * 0.1)
      )
        return;
      video.removeEventListener("timeupdate", capture);
      const canvas = document.createElement("canvas");
      canvas.width = 288;
      canvas.height = 162;
      const scale = Math.max(canvas.width / video.videoWidth, canvas.height / video.videoHeight);
      const w = video.videoWidth * scale;
      const h = video.videoHeight * scale;
      try {
        canvas.getContext("2d").drawImage(video, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
        canvas.toBlob(
          (blob) => {
            if (disposed || !blob || blob.size > 32768) return;
            if (frames.size >= 48) {
              const oldest = frames.keys().next().value;
              URL.revokeObjectURL(frames.get(oldest));
              frames.delete(oldest);
            }
            frames.set(key, URL.createObjectURL(blob));
            listeners.forEach((listener) => listener());
          },
          "image/jpeg",
          0.7,
        );
      } catch {
        // Protected media may disallow canvas readback.
      }
    }
    video.addEventListener("timeupdate", capture);
    return () => {
      disposed = true;
      video.removeEventListener("timeupdate", capture);
    };
  }, [player, id, src]);
}
