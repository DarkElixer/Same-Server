import { nearest } from "./direction";
import { remoteKey, arrows } from "./keys";
import "./remote.css";

const controls = "a[href],button,input,select,textarea,[tabindex='0']";
const root = document.documentElement;

function layer() {
  const dialogs = document.querySelectorAll(
    '[role="dialog"]:not([hidden]),[data-channel-drawer],[data-boost]',
  );
  return dialogs[dialogs.length - 1] || document.fullscreenElement || document;
}

function targets(scope, direction, current) {
  const horizontal = direction === "ArrowLeft" || direction === "ArrowRight";
  const currentRail = current?.closest("[data-rail]");
  const rail = horizontal && currentRail;
  const inHeader = current?.closest("header");
  const rowBounds = new Map();
  const result = [];
  const region = rail || (horizontal && inHeader) || scope;
  for (const node of region.querySelectorAll(controls)) {
    if (
      node === current ||
      (direction && !inHeader && node.closest("[data-tv-nav]")) ||
      node.matches(":disabled,[data-slide],[href='#main-content'],[aria-disabled=true]") ||
      node.closest("[hidden],[inert],[aria-hidden=true]")
    )
      continue;
    if (node.tabIndex < 0 && !node.matches('[role="tab"]')) continue;
    // Each poster has a play and save overlay. Move between poster links in one press.
    const row = node.closest("[data-rail]");
    if (node.closest("[data-poster]") && !node.matches("a:first-child")) continue;
    if (row) {
      let tile = node;
      while (tile.parentElement !== row) tile = tile.parentElement;
      if (tile.querySelector("a[href]") !== node) continue;
    }
    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height || getComputedStyle(node).visibility === "hidden") continue;
    if (direction && !horizontal && (rect.right <= 0 || rect.left >= window.innerWidth)) continue;
    if (direction && !horizontal && row && row !== currentRail) {
      if (!rowBounds.has(row)) rowBounds.set(row, row.getBoundingClientRect());
      const bounds = rowBounds.get(row);
      const center = (rect.left + rect.right) / 2;
      if (center < bounds.left || center > bounds.right) continue;
    }
    // Sticky navigation belongs above the first content row, even on a long page.
    if (scope === document && node.closest("header") && !inHeader && window.scrollY > 0) {
      rect.y -= window.scrollY;
    }
    result.push({ node, rect });
  }
  return result;
}

function focus(node) {
  if (!node) return;
  node.focus({ preventScroll: true });
  if (node.closest("header")) return;
  if (root.hasAttribute("data-tv") && node.closest("[data-feature], [data-picks], [data-collections]")) {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const rect = node.getBoundingClientRect();
  const centered = rect.bottom > window.innerHeight - 24 || rect.top < 80;
  node.scrollIntoView({ block: centered ? "center" : "nearest", inline: "nearest", behavior: "instant" });
}

function initial(scope) {
  const nodes = targets(scope).map((entry) => entry.node);
  return (
    nodes.find((node) => node.matches("[data-primary], [data-start]")) ||
    nodes.find((node) => !node.closest("header")) ||
    nodes[0]
  );
}

function dismiss(event, key) {
  const active = document.activeElement;
  if (active.hasAttribute("data-adjusting")) {
    active.removeAttribute("data-adjusting");
    event.preventDefault();
    return;
  }
  const drawer = document.querySelector("[data-channel-drawer]");
  if (drawer) {
    const toggle = document.querySelector("[data-channels]");
    toggle?.click();
    focus(toggle);
  } else if (active.closest('[role="dialog"]') || document.querySelector('[role="dialog"],[data-boost]')) {
    if (key === "Escape") return;
    active.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true }),
    );
  } else if (document.fullscreenElement) {
    if (key === "Escape") return;
    document.exitFullscreen().catch(() => {});
  } else {
    const back = document.querySelector("[data-player-back]");
    if (back) back.click();
    else if (window.history.state?.idx > 0) window.history.back();
    else return;
  }
  event.preventDefault();
  event.stopPropagation();
}

// A history entry may contain the same title in multiple rails.
function identity(node) {
  const row = node.closest("[data-rail]")?.dataset.rail || "";
  return JSON.stringify([
    row,
    node.tagName,
    node.getAttribute("href") || node.getAttribute("aria-label") || node.textContent,
  ]);
}

export function installRemote(router) {
  let location = router.state.location;
  let cancelRestore = () => {};
  const remembered = new Map();

  function save(key, value) {
    remembered.set(key, value);
    if (remembered.size > 60) remembered.delete(remembered.keys().next().value);
  }

  function remember(event) {
    const node = event.target.closest(controls);
    if (!root.hasAttribute("data-remote") || !node || node.closest('[role="dialog"],[data-channel-drawer]'))
      return;
    save(location.key, identity(node));
  }

  function stopAdjusting() {
    document.querySelector("[data-adjusting]")?.removeAttribute("data-adjusting");
  }

  function leaveRemoteMode() {
    stopAdjusting();
    cancelRestore();
    root.removeAttribute("data-remote");
  }

  let contentFocus;
  const unsubscribe = router.subscribe((state) => {
    const next = state.location;
    if (next.key === location.key) return;
    contentFocus = null;
    const previous = location;
    location = next;
    if (!root.hasAttribute("data-remote")) return;
    if (previous.pathname === next.pathname && state.historyAction === "REPLACE") {
      if (remembered.has(previous.key)) save(next.key, remembered.get(previous.key));
      return;
    }
    cancelRestore();
    const wanted = state.historyAction === "POP" && remembered.get(next.key);
    if (!next.pathname.includes("/play/")) restoreFocus(wanted);
  });

  if (root.hasAttribute("data-tv") && !location.pathname.includes("/play/")) {
    root.setAttribute("data-remote", "");
    restoreFocus();
  }

  function restoreFocus(wanted) {
    // Lazy routes and catalog pages can mount after the URL changes.
    const observer = new MutationObserver(restore);
    const timeout = setTimeout(() => {
      cancelRestore();
      focus(initial(layer()));
    }, 3500);
    const frame = requestAnimationFrame(() => {
      observer.observe(document.body, { childList: true, subtree: true });
      restore();
    });
    cancelRestore = () => {
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
    function restore() {
      const main = document.querySelector("#main-content");
      if (!main || main.dataset.entry !== location.key || main.getAttribute("aria-busy") === "true") return;
      if (root.hasAttribute("data-tv") && main.querySelector("[data-loading-feature]")) return;
      const target = wanted
        ? targets(document).find(({ node }) => identity(node) === wanted)?.node
        : initial(main);
      if (target) {
        cancelRestore();
        focus(target);
      }
    }
  }

  function onKey(event) {
    if (event.key === "Tab") {
      leaveRemoteMode();
      return;
    }
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const key = remoteKey(event);
    const active = document.activeElement;
    const editing = active.matches("input:not([type=range]),textarea,[contenteditable]");
    if (key === "Back") {
      if (!root.hasAttribute("data-remote") && (event.key === "Escape" || event.key === "Backspace")) return;
      if (editing && event.key === "Backspace") return;
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      dismiss(event, event.key);
      return;
    }
    const select = key === "Select";
    if (!select && !arrows.includes(key)) return;
    if (editing && select && event.key !== "Enter") {
      event.preventDefault();
      if (active.form) active.form.requestSubmit();
      else active.click();
      return;
    }
    if (
      editing &&
      (select ||
        active.matches("textarea") ||
        active.isContentEditable ||
        (key === "ArrowLeft" && active.selectionStart > 0) ||
        (key === "ArrowRight" && active.selectionEnd < active.value.length))
    )
      return;
    if (select && active.hasAttribute("data-volume")) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) active.toggleAttribute("data-adjusting");
      return;
    }
    if (active.matches("input[type=range]") && (key === "ArrowLeft" || key === "ArrowRight")) {
      if (
        !active.hasAttribute("data-volume") ||
        active.hasAttribute("data-adjusting") ||
        !root.hasAttribute("data-remote")
      )
        return;
    }
    if (active.matches('[role="tab"]') && (key === "ArrowLeft" || key === "ArrowRight")) return;

    const scope = layer();
    const current = active.matches(controls) && scope.contains(active) ? active : null;
    const player = document.querySelector("[data-player]");
    if (
      !current &&
      player &&
      !root.hasAttribute("data-remote") &&
      (key === "ArrowLeft" || key === "ArrowRight")
    )
      return;
    cancelRestore();
    root.setAttribute("data-remote", "");
    if (select && current && event.key === "Enter" && !event.repeat) return;
    event.preventDefault();
    event.stopPropagation();
    if (select && event.repeat) return;
    if (!current) {
      const first = initial(scope);
      focus(first);
      if (select && first?.matches("[data-primary]")) first.click();
    } else if (select) {
      if (current.matches("select") && current.showPicker && event.isTrusted) current.showPicker();
      else current.click();
    } else {
      const sidebar = scope === document && document.querySelector("[data-tv-nav]");
      if (sidebar && sidebar.contains(current)) {
        if (key === "ArrowRight") {
          focus(contentFocus?.isConnected ? contentFocus : initial(document));
        } else if (key !== "ArrowLeft") {
          focus(nearest(current.getBoundingClientRect(), targets(sidebar, key, current), key));
        }
        return;
      }
      const next = nearest(current.getBoundingClientRect(), targets(scope, key, current), key);
      if (sidebar && !next && key === "ArrowLeft") {
        contentFocus = current;
        focus(sidebar.querySelector("[aria-current]") || sidebar.querySelector("a"));
      } else focus(next);
    }
  }

  function openDrawer(event) {
    if (!root.hasAttribute("data-remote") || !event.target.closest("[data-channels]")) return;
    requestAnimationFrame(() => {
      const drawer = document.querySelector("[data-channel-drawer]");
      if (drawer) focus(drawer.querySelector("[aria-current]") || drawer.querySelector("button"));
    });
  }
  document.addEventListener("click", openDrawer);
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("focusout", stopAdjusting);
  document.addEventListener("focusin", remember);
  document.addEventListener("pointerdown", leaveRemoteMode, true);
  return () => {
    unsubscribe();
    leaveRemoteMode();
    document.removeEventListener("click", openDrawer);
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("focusout", stopAdjusting);
    document.removeEventListener("focusin", remember);
    document.removeEventListener("pointerdown", leaveRemoteMode, true);
  };
}
