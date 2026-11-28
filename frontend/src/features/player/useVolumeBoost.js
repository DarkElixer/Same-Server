import { useEffect, useRef, useState } from "react";

export const NORMAL_VOLUME_PERCENT = 100;
export const MAX_VOLUME_BOOST = 500;

function setBoost(graph, percent) {
  const now = graph.context.currentTime;
  graph.gain.gain.setTargetAtTime(percent / NORMAL_VOLUME_PERCENT, now, 0.03);
  graph.limiter.ratio.setValueAtTime(percent > NORMAL_VOLUME_PERCENT ? 20 : 1, now);
}

export function useVolumeBoost(videoRef) {
  const audioRef = useRef(null);
  const [status, setStatus] = useState("unsupported");
  const [percent, setPercent] = useState(NORMAL_VOLUME_PERCENT);

  useEffect(() => {
    if (window.AudioContext || window.webkitAudioContext) setStatus("idle");

    return () => {
      const context = audioRef.current?.context;
      audioRef.current = null;
      if (context) context.close().catch(() => {});
    };
  }, []);

  async function prepareBoost() {
    const video = videoRef.current;
    if (!video || status !== "idle" || audioRef.current) return;

    setStatus("starting");
    let graph = null;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      graph = { context: new AudioContext() };
      audioRef.current = graph;
      const { context } = graph;
      // Open audio from the button click, before a touch gesture moves the slider.
      if (context.state !== "running") await context.resume();
      if (audioRef.current !== graph) return;
      if (context.state !== "running") throw new Error("Audio context did not start");

      const gain = context.createGain();
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -1;
      limiter.knee.value = 0;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.12;
      limiter.ratio.value = 1;
      gain.connect(limiter);
      limiter.connect(context.destination);
      context.createMediaElementSource(video).connect(gain);
      Object.assign(graph, { gain, limiter });

      setStatus("ready");
    } catch {
      if (audioRef.current !== graph) return;
      audioRef.current = null;
      graph?.context.close().catch(() => {});
      setStatus("failed");
    }
  }

  function changeBoost(value) {
    if (status !== "ready" || !Number.isFinite(value)) return;
    const next = Math.min(MAX_VOLUME_BOOST, Math.max(NORMAL_VOLUME_PERCENT, value));
    setBoost(audioRef.current, next);
    setPercent(next);
  }

  return { status, percent, prepareBoost, changeBoost };
}
