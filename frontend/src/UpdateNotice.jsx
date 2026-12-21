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
  border: 1px solid #ffffff24;
  border-radius: 18px;
  background: #281f2e;
  color: #fff7ff;
  box-shadow: 0 8px 32px #0006;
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
    background: #ffffff10;
    color: inherit;
    font-size: 14px;
    font-weight: 600;
  }
  button:first-child { background: #efa4d3; color: #211523; }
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
