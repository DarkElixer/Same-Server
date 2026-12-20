// Keep the last usable position separate from throttled watch history. Replacing
// the media source emits pause and timeupdate events, often at time zero.
export function createPlaybackCheckpoint(initialTime, autoPlay) {
  let position = initialTime || 0;
  let playing = autoPlay;
  let restoring = false;

  return {
    get position() { return position; },
    get playing() { return playing; },
    setPlaying(value) {
      if (!restoring) playing = value;
    },
    track(video) {
      if (restoring || !video.readyState || !Number.isFinite(video.currentTime)) return false;
      position = video.currentTime;
      return true;
    },
    interrupt(video) {
      if (!restoring && video.currentTime > 0 && Number.isFinite(video.currentTime)) {
        position = video.currentTime;
      }
      restoring = true;
    },
    restored() {
      restoring = false;
    },
  };
}
