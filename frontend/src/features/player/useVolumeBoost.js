import { useEffect, useRef, useState } from "react";

export const BOOST_PERCENT = 150;

function setBoost(graph, enabled) {
  const now = graph.context.currentTime;
  graph.gain.gain.setTargetAtTime(enabled ? BOOST_PERCENT / 100 : 1, now, 0.03);
  graph.limiter.ratio.setValueAtTime(enabled ? 20 : 1, now);
}

export function useVolumeBoost(videoRef) {
  const audioRef = useRef(null);
  const [status, setStatus] = useState("unsupported");

  useEffect(() => {
    if (window.AudioContext || window.webkitAudioContext) setStatus("off");

    return () => {
      const context = audioRef.current?.context;
      audioRef.current = null;
      if (context) context.close().catch(() => {});
    };
  }, []);

  async function toggleBoost() {
    const video = videoRef.current;
    if (!video || (status !== "off" && status !== "on")) return;

    if (status === "on") {
      setBoost(audioRef.current, false);
      setStatus("off");
      return;
    }

    setStatus("starting");
    let graph = audioRef.current;
    try {
      if (!graph) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        graph = { context: new AudioContext() };
        audioRef.current = graph;
      }
      const { context } = graph;
      // Resume during the user gesture before routing the video through Web Audio.
      if (context.state !== "running") await context.resume();
      if (audioRef.current !== graph) return;

      if (!graph.gain) {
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
      }

      setBoost(graph, true);
      setStatus("on");
    } catch {
      if (audioRef.current !== graph) return;
      if (graph && !graph.gain) {
        audioRef.current = null;
        graph.context.close().catch(() => {});
      }
      setStatus("failed");
    }
  }

  return { status, toggleBoost };
}
