const preference = "same-server:tv";

export function isTvBrowser(agent) {
  return /smart[- ]?tv|tizen|web[o0]s|hbbtv|googletv|android[ -]?tv|bravia|fire[ -]?tv|\bAFT\w+|shield android|vidaa|crkey|roku|netcast/i.test(
    agent,
  );
}

export function initializeTv() {
  let enabled = isTvBrowser(navigator.userAgent);
  try {
    const saved = localStorage.getItem(preference);
    if (saved !== null) enabled = saved === "true";
  } catch {
    // Some TV browsers disable storage.
  }
  document.documentElement.toggleAttribute("data-tv", enabled);
}

export function setTv(enabled) {
  document.documentElement.toggleAttribute("data-tv", enabled);
  try {
    if (enabled === isTvBrowser(navigator.userAgent)) localStorage.removeItem(preference);
    else localStorage.setItem(preference, String(enabled));
  } catch {
    // The choice still applies to this session.
  }
}
