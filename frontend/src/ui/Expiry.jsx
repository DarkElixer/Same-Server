import { lazy, Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PiUserCircle } from "react-icons/pi";
import { useLocation } from "react-router-dom";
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

const AccountPanel = lazy(() => import("./AccountPanel"));

export default function Expiry({ tv, toggleLayout }) {
  const { pathname } = useLocation();
  const { data } = useQuery({ queryKey: ["profile"], queryFn: getProfile, staleTime: 60 * 60 * 1000 });
  const date = new Date(data?.expiry || NaN);
  const remaining = date.getTime() - Date.now();
  const soon = remaining <= 7 * 86400000;
  const label = remaining < 0 ? "Expired" : `Expires ${date.toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric",
  })}`;

  const [activePath, setActivePath] = useState();
  const open = activePath === pathname;
  const trigger = (
    <button type="button" aria-label={soon ? `Account, ${label}` : "Account"} title="Account" aria-haspopup="dialog">
      <PiUserCircle aria-hidden="true" />
      {soon && <Warning />}
    </button>
  );
  const button = <button {...trigger.props} onClick={() => setActivePath(pathname)} aria-busy={open} />;
  if (activePath === undefined) return button;
  return (
    <Suspense fallback={button}>
      <AccountPanel open={open} trigger={trigger} tv={tv} toggleLayout={toggleLayout} soon={soon}
        label={Number.isFinite(remaining) ? label : null} setOpen={next => setActivePath(next ? pathname : null)} />
    </Suspense>
  );
}
