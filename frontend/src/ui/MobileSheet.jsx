import { useRef } from "react";
import { SheetLayer } from "../navigation/BackBoundary";
import { Drawer } from "@base-ui/react/drawer";
import { PiXBold } from "react-icons/pi";
import styled from "styled-components";

const Shade = styled(Drawer.Backdrop)`
  position: fixed;
  inset: 0;
  background: #08050cb3;
  opacity: calc(1 - var(--drawer-swipe-progress, 0));
  @media (prefers-reduced-motion: no-preference) {
    transition: opacity 200ms ease;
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
  pointer-events: none;
  z-index: 3100;
`;

const Sheet = styled(Drawer.Popup)`
  position: fixed;
  z-index: 3100;
  pointer-events: auto;
  bottom: 0;
  transform: translate3d(0, var(--drawer-swipe-movement-y, 0px), 0);
  inset-inline: 0;
  margin: auto;
  max-width: 54rem;
  background: #241b2a;
  color: #faf6fc;
  border-radius: 2.2rem 2.2rem 0 0;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  max-height: min(85dvh, 64rem);
  @media (prefers-reduced-motion: no-preference) {
    transition: transform 280ms cubic-bezier(0.22, 0.8, 0.25, 1);
    &[data-swiping] {
      transition: none;
    }
    &[data-ending-style] {
      transition-duration: calc(240ms * var(--drawer-swipe-strength, 1));
      transition-timing-function: ease-out;
    }
    &[data-starting-style],
    &[data-ending-style] {
      transform: translateY(100%);
    }
  }
  > header {
    position: relative;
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
      background: #bdaec480;
    }
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.6rem 1.2rem 0.5rem 2.4rem;
    h2 {
      overflow-wrap: anywhere;
      line-height: 1.25;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      font-size: 1.8rem;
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
      background: #ffffff0d;
      font-size: 1.6rem;
      border: 0;
    }
  }
  > [data-sheet-body] {
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
    padding: 0 1.6rem 1.6rem;
    font-size: 1.6rem;
  }
`;

export function MobileSheet({ label, trigger, open, onOpenChange, children, closeLabel = "Close" }) {
  const actions = useRef(null);
  return (
    <Drawer.Root actionsRef={actions} open={open} onOpenChange={onOpenChange}>
      {trigger && <Drawer.Trigger render={trigger} />}
      <Drawer.Portal container={document.fullscreenElement || undefined}>
        <Shade />
        <Viewport>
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
