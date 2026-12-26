import { useRef, useSyncExternalStore } from "react";
import { SheetLayer } from "../navigation/BackBoundary";
import { Drawer } from "@base-ui/react/drawer";
import { PiXBold } from "react-icons/pi";
import styled from "styled-components";

// Match the player's CSS rotation when the browser cannot lock landscape.
const portrait = window.matchMedia("(pointer: coarse) and (orientation: portrait)");

function subscribeOrientation(update) {
  portrait.addListener(update);
  document.addEventListener("fullscreenchange", update);
  return () => {
    portrait.removeListener(update);
    document.removeEventListener("fullscreenchange", update);
  };
}

function fullscreenPlayer() {
  return document.fullscreenElement?.querySelector(":scope > [data-player]")
    ? document.fullscreenElement
    : null;
}

function sheetOrientation() {
  return fullscreenPlayer() && portrait.matches ? "left" : "down";
}

const Shade = styled(Drawer.Backdrop)`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  opacity: calc(1 - var(--drawer-swipe-progress, 0));
  @media (prefers-reduced-motion: no-preference) {
    transition: opacity 240ms var(--ease-out);
    &[data-starting-style],
    &[data-ending-style] {
      opacity: 0;
    }
  }
  z-index: 3100;
`;

const Viewport = styled(Drawer.Viewport)`
  position: fixed;
  inset: 0;
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-side: max(env(safe-area-inset-left, 0px), env(safe-area-inset-right, 0px));
  &[data-rotated] {
    inset: 50% auto auto 50%;
    width: 100dvh;
    height: 100dvw;
    transform: translate(-50%, -50%) rotate(90deg);
    --safe-top: env(safe-area-inset-right, 0px);
    --safe-bottom: env(safe-area-inset-left, 0px);
    --safe-side: max(env(safe-area-inset-top, 0px), env(safe-area-inset-bottom, 0px));
  }
  pointer-events: none;
  z-index: 3100;
`;

const Sheet = styled(Drawer.Popup)`
  position: absolute;
  z-index: 3100;
  pointer-events: auto;
  bottom: 0;
  /* The sheet itself takes focus on open; its controls keep their rings. */
  &:focus {
    outline: none;
  }
  transform: translate3d(0, var(--drawer-swipe-movement-y, 0px), 0);
  &[data-swipe-direction="left"][data-swiping] {
    /* Override the drawer's inline screen-axis translation inside the rotated viewport. */
    transform: translateY(calc(-1 * var(--drawer-swipe-movement-x, 0px))) !important;
  }
  inset-inline: 0;
  margin: auto;
  box-sizing: border-box;
  width: min(100%, 54rem);
  max-width: calc(100% - 2 * var(--safe-side));
  min-width: 0;
  overflow-x: clip;
  > * {
    box-sizing: border-box;
    min-width: 0;
    max-width: 100%;
    overflow-wrap: anywhere;
  }
  background: var(--bg);
  color: var(--ink);
  border-radius: 2.6rem 2.6rem 0 0;
  padding-bottom: var(--safe-bottom);
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  max-height: min(85%, 64rem, calc(100% - var(--safe-top)));
  @media (orientation: landscape) {
    max-height: min(64rem, calc(100% - var(--safe-top) - 8px));
  }
  [data-rotated] & {
    max-height: min(64rem, calc(100% - var(--safe-top) - 8px));
  }
  @media (prefers-reduced-motion: no-preference) {
    transition: transform 420ms var(--ease-standard);
    &[data-swiping] {
      transition: none;
    }
    &[data-ending-style] {
      transition-duration: calc(240ms * var(--drawer-swipe-strength, 1));
      transition-timing-function: var(--ease-sheet);
    }
    &[data-starting-style],
    &[data-ending-style] {
      transform: translateY(100%);
    }
  }
  > header {
    position: relative;
    flex: none;
    touch-action: none;
    user-select: none;
    &::before {
      content: "";
      position: absolute;
      top: 0.8rem;
      left: 50%;
      transform: translateX(-50%);
      width: 4rem;
      height: 0.4rem;
      border-radius: 99rem;
      background: var(--line);
    }
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2.4rem 1.6rem 1rem;
    @media (max-height: 540px) {
      padding-block: 1rem 0;
    }
    [data-rotated] & { padding-block: 1rem 0; }
    h2 {
      flex: 1;
      padding-left: 4.4rem;
      text-align: center;
      overflow-wrap: anywhere;
      line-height: 1.25;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      font-size: 2rem;
      font-weight: 700;
      margin: 0;
    }
    button {
      flex: none;
      width: 4.4rem;
      height: 4.4rem;
      border-radius: 50%;
      display: grid;
      place-items: center;
      color: inherit;
      background: var(--surface-raised);
      font-size: 1.6rem;
      border: 0;
    }
  }
  > [data-sheet-body] {
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior: contain;
    padding: 0 1.6rem 1.6rem;
    font-size: 1.6rem;
  }
`;

export function MobileSheet({ label, trigger, open, onOpenChange, children, closeLabel = "Close" }) {
  const actions = useRef(null);
  const direction = useSyncExternalStore(subscribeOrientation, sheetOrientation);
  return (
    <Drawer.Root swipeDirection={direction} actionsRef={actions} open={open} onOpenChange={onOpenChange}>
      {trigger && <Drawer.Trigger render={trigger} />}
      <Drawer.Portal container={document.fullscreenElement || undefined}>
        <Shade />
        <Viewport data-rotated={direction === "left" || undefined}>
          <SheetLayer actions={actions}>
            <Sheet data-mobile-sheet="">
              <header>
                <Drawer.Title>{label}</Drawer.Title>
                <Drawer.Close aria-label={closeLabel}>
                  <PiXBold />
                </Drawer.Close>
              </header>
              {children}
            </Sheet>
          </SheetLayer>
        </Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
