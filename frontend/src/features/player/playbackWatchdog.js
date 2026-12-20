export const stallTimeout = 15000;

// Waiting events can repeat during a single stall, or never fire at all.
// Only movement of the media clock earns another timeout.
export function watchPlayback(video, onStall) {
  let timer;
  let position;

  function stop() {
    clearTimeout(timer);
  }

  function arm() {
    stop();
    if (video.paused || video.ended || video.error) return;
    position = video.currentTime;
    timer = setTimeout(() => {
      if (video.paused || video.ended || video.error) return;
      if (video.currentTime !== position) arm();
      else onStall();
    }, stallTimeout);
  }

  function progress() {
    if (video.currentTime !== position) arm();
  }

  const listeners = {
    play: arm,
    seeking: arm,
    timeupdate: progress,
    pause: stop,
    ended: stop,
    error: stop,
  };
  for (const [event, listener] of Object.entries(listeners)) video.addEventListener(event, listener);
  arm();
  return () => {
    stop();
    for (const [event, listener] of Object.entries(listeners)) video.removeEventListener(event, listener);
  };
}
