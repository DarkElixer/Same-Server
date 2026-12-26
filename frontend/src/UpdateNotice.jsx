import { useEffect, useState } from "react";
import styled from "styled-components";
import { watchUpdates } from "./appUpdates";

const Notice = styled.aside`
  position: fixed;
  z-index: 1000;
  right: 16px;
  bottom: calc(24px + env(safe-area-inset-bottom));
  width: min(340px, calc(100vw - 32px));
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 1.2rem 4rem rgba(0, 0, 0, 0.45);
  @media (prefers-reduced-motion: no-preference) {
    animation: rise 380ms var(--ease-out);
  }
  font-size: 16px;

  body:has([data-player], [data-mobile-sheet]) & { display: none; }
  @media (max-width: 900px) {
    bottom: calc(92px + env(safe-area-inset-bottom));
  }
  > div {
    display: flex;
    gap: 8px;
    margin-top: 12px;
  }
  button {
    flex: 1;
    min-height: 44px;
    border-radius: 24px;
    border: none;
    background: var(--surface-raised);
    color: inherit;
    font-size: 14px;
    font-weight: 600;
  }
  button:first-child { background: var(--brand); color: var(--on-brand); }
  button:focus-visible { outline: 2px solid white; outline-offset: 2px; }
`;

export default function UpdateNotice() {
  const [apply, setApply] = useState(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    // Mounted once at the app root for the lifetime of the document.
    watchUpdates(update => setApply(() => update)).catch(error => {
      console.warn("App update registration failed", error);
    });
  }, []);

  if (!apply) return null;
  return (
    <Notice aria-label="App update">
      <strong role="status">A new version is ready</strong>
      <div>
        <button type="button" onClick={apply}>Update now</button>
        <button type="button" onClick={() => setApply(null)}>Later</button>
      </div>
    </Notice>
  );
}
