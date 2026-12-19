import { Dialog } from "@base-ui/react/dialog";
import { useQuery } from "@tanstack/react-query";
import { PiClockCounterClockwise, PiHeart, PiTelevision, PiUserCircle } from "react-icons/pi";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";
import { getProfile } from "../services/apiIptv";

const Warning = styled.span`
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  width: 0.9rem;
  height: 0.9rem;
  border-radius: 50%;
  background: #ff947e;
  box-shadow: 0 0 0 2px #211628;
`;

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
  a, button {
    display: flex;
    align-items: center;
    gap: 1rem;
    min-height: 4.4rem;
    padding: 0 1.2rem;
    font-size: 1.4rem;
    border-radius: 1rem;
  }
  :is(a,button):hover, :is(a,button):focus-visible {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }
  svg { font-size: 2rem; }
`;

const ExpiryTag = styled.p`
  margin: 0 1.2rem 0.6rem;
  padding-bottom: 1.4rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ $soon, theme }) => ($soon ? "#ffac98" : theme.colors.muted)};
  font-size: 1.35rem;
  line-height: 1.4;
`;

export default function Expiry({ tv, toggleLayout }) {
  const { pathname } = useLocation();
  const { data } = useQuery({ queryKey: ["profile"], queryFn: getProfile, staleTime: 60 * 60 * 1000 });
  const date = new Date(data?.expiry || NaN);
  const remaining = date.getTime() - Date.now();
  const soon = remaining <= 7 * 86400000;
  const label = remaining < 0 ? "Expired" : `Expires ${date.toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric",
  })}`;

  return (
    <Dialog.Root key={pathname} modal={false}>
      <Dialog.Trigger aria-label={soon ? `Account, ${label}` : "Account"} title="Account">
        <PiUserCircle aria-hidden="true" />
        {soon && <Warning />}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Account data-account>
          <Dialog.Title>Account</Dialog.Title>
          {Number.isFinite(remaining) && <ExpiryTag $soon={soon}>{label}</ExpiryTag>}
          <Dialog.Close render={<Link to="/my-list" />} nativeButton={false}>
            <PiHeart aria-hidden="true" /> My List
          </Dialog.Close>
          <Dialog.Close render={<Link to="/history" />} nativeButton={false}>
            <PiClockCounterClockwise aria-hidden="true" /> Watch history
          </Dialog.Close>
          <Dialog.Close onClick={toggleLayout}>
            <PiTelevision aria-hidden="true" /> {tv ? "Use standard layout" : "Use TV layout"}
          </Dialog.Close>
        </Account>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
