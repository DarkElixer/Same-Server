// One budget per channel, shared by replacement HLS sessions. A short burst
// of playback between failures must not restart the retry loop.
const delays = [1000, 2000, 4000];

export function createLiveRecovery() {
  let attempts = 0;
  let timer;
  let failed = false;
  let cancelOnline;

  function clear() {
    clearTimeout(timer);
    cancelOnline?.();
    cancelOnline = undefined;
    failed = false;
  }

  return {
    clear,
    reset() {
      clear();
      attempts = 0;
    },
    playing() {
      if (failed || !attempts) return;
      clearTimeout(timer);
      timer = setTimeout(() => { attempts = 0; }, 30000);
    },
    fail(reconnect, exhausted, network) {
      if (failed) return;
      failed = true;
      clearTimeout(timer);
      if (attempts === delays.length) {
        // Stay idle until connectivity returns or the viewer retries manually.
        const resume = () => {
          attempts = 0;
          reconnect();
        };
        network?.addEventListener("online", resume, { once: true });
        cancelOnline = () => network?.removeEventListener("online", resume);
        exhausted();
        return;
      }
      timer = setTimeout(reconnect, delays[attempts++]);
    },
  };
}
