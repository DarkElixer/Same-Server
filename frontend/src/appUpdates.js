// A reload here would stop a video, close a menu or lose what is being typed.
function isBusy() {
  if (document.querySelector("[data-player], [data-mobile-sheet], [role='dialog']")) return true;
  return !document.hidden && Boolean(document.activeElement?.matches("input, textarea, select"));
}

export function applyUpdates(workers, registration, { busy, reload, retry = 1000 }) {
  // The first install also takes control of the page, but there is nothing to update yet.
  let controlled = Boolean(workers.controller);
  let timer;

  function whenIdle(action) {
    clearInterval(timer);
    if (!busy()) return action();
    timer = setInterval(() => {
      if (busy()) return;
      clearInterval(timer);
      action();
    }, retry);
  }
  function activate() {
    if (!registration.waiting || !workers.controller) return;
    whenIdle(() => registration.waiting?.postMessage({ type: "SKIP_WAITING" }));
  }
  function watchInstall() {
    registration.installing?.addEventListener("statechange", activate);
  }

  // Runs in every open tab, so one that was busy when another tab updated still reloads later.
  workers.addEventListener("controllerchange", () => {
    if (controlled) whenIdle(reload);
    controlled = true;
  });
  registration.addEventListener("updatefound", watchInstall);
  watchInstall();
  activate();
}

export async function watchUpdates() {
  const workers = navigator.serviceWorker;
  if (!workers) return;
  const registration = await workers.register("/sw.js", { updateViaCache: "none" });
  applyUpdates(workers, registration, { busy: isBusy, reload: () => window.location.reload() });

  const check = () => {
    if (document.hidden || !navigator.onLine || registration.installing) return;
    registration.update().catch(() => {}); // Retry on the next check.
  };
  document.addEventListener("visibilitychange", check);
  window.addEventListener("online", check);
  window.addEventListener("pageshow", event => {
    if (event.persisted) check();
  });
  window.setInterval(check, 60 * 1000);
  check();
}
