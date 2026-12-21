export async function watchUpdates(notify) {
  const workers = navigator.serviceWorker;
  const registration = await workers.register("/sw.js", { updateViaCache: "none" });
  let applying = false;
  let offered;

  function offerUpdate() {
    const worker = registration.waiting;
    if (!worker || !workers.controller || worker === offered) return;
    offered = worker;
    notify(() => {
      // Another tab may already have activated the release.
      if (!registration.waiting) return window.location.reload();
      applying = true;
      registration.waiting.postMessage({ type: "SKIP_WAITING" });
    });
  }

  workers.addEventListener("controllerchange", () => {
    if (applying) window.location.reload();
  });
  function watchInstall() {
    registration.installing?.addEventListener("statechange", offerUpdate);
  }
  registration.addEventListener("updatefound", watchInstall);
  watchInstall();
  offerUpdate();

  const check = () => {
    if (document.hidden || !navigator.onLine || registration.installing || applying) return;
    registration.update().catch(() => {}); // Retry on the next check.
  };
  document.addEventListener("visibilitychange", check);
  window.addEventListener("online", check);
  window.addEventListener("pageshow", event => {
    if (event.persisted) check();
  });
  window.setInterval(check, 15 * 60 * 1000);
  check();
}
