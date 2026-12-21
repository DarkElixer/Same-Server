import { useMobileSheet } from "./useMobileSheet";
import { MobileSheet } from "./MobileSheet";
import { Drawer } from "@base-ui/react/drawer";
import { Dialog } from "@base-ui/react/dialog";
import { PiClockCounterClockwise, PiHeart, PiTelevision } from "react-icons/pi";
import { Link } from "react-router-dom";
import styled from "styled-components";

const Account = styled(Dialog.Popup)`
  position: fixed;
  top: calc(var(--app-header-height) + env(safe-area-inset-top, 0px) + 0.6rem);
  right: max(var(--page-px), calc((100% - var(--page-max)) / 2 + var(--page-px)));
  z-index: 2100;
  width: min(24rem, calc(100% - 2 * var(--page-px)));
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 1.6rem;
  box-shadow: 0 12px 36px #10081966;
  padding: 0.8rem;

  &[data-sheet-body] {
    position: static;
    width: 100%;
    border: 0;
    background: transparent;
    box-shadow: none;
  }
  h2 {
    padding: 1rem 1.2rem;
    font-size: 1.6rem;
  }
  button {
    background: transparent;
    color: inherit;
    width: 100%;
    border: none;
    cursor: pointer;
  }
  a,
  button {
    display: flex;
    align-items: center;
    gap: 1rem;
    min-height: 4.4rem;
    padding: 0 1.2rem;
    font-size: 1.4rem;
    border-radius: 1rem;
  }
  :is(a, button):hover,
  :is(a, button):focus-visible {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }
  svg {
    font-size: 2rem;
  }
`;

const ExpiryTag = styled.p`
  margin: 0 1.2rem 0.6rem;
  padding-bottom: 1.4rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ $soon, theme }) => ($soon ? "#ffac98" : theme.colors.muted)};
  font-size: 1.35rem;
  line-height: 1.4;
`;

export default function AccountPanel({ open, trigger, label, soon, tv, toggleLayout, setOpen }) {
  const mobile = useMobileSheet();
  const Close = mobile ? Drawer.Close : Dialog.Close;
  const actions = (
    <>
      {label && <ExpiryTag $soon={soon}>{label}</ExpiryTag>}
      <Close render={<Link to="/my-list" />} nativeButton={false}>
        <PiHeart aria-hidden="true" /> My List
      </Close>
      <Close render={<Link to="/history" />} nativeButton={false}>
        <PiClockCounterClockwise aria-hidden="true" /> Watch history
      </Close>
      <Close onClick={toggleLayout}>
        <PiTelevision aria-hidden="true" /> {tv ? "Use standard layout" : "Use TV layout"}
      </Close>
    </>
  );
  if (mobile)
    return (
      <MobileSheet label="Account" trigger={trigger} open={open} onOpenChange={setOpen}>
        <Account as="div" data-account data-sheet-body="">
          {actions}
        </Account>
      </MobileSheet>
    );
  return (
    <Dialog.Root open={open} modal={false} onOpenChange={setOpen}>
      <Dialog.Trigger render={trigger} />
      <Dialog.Portal>
        <Account data-account>
          <Dialog.Title>Account</Dialog.Title>
          {actions}
        </Account>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
