import { useSyncExternalStore } from "react";

const phone = window.matchMedia("(max-width: 700px), (pointer: coarse) and (max-height: 540px)");
function subscribe(update) {
  phone.addListener(update);
  return () => phone.removeListener(update);
}

export function useMobileSheet() {
  return useSyncExternalStore(
    subscribe,
    () => phone.matches && !document.documentElement.hasAttribute("data-tv"),
  );
}

