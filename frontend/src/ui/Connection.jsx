import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ErrorScreen from "./Error";
import styled from "styled-components";
import { useFavorites, toggleFavorite, isFavorite } from "../util/favorites";

const Banner = styled.div`
  position: fixed;
  inset: auto 0 calc(9rem + env(safe-area-inset-bottom));
  margin: auto;
  width: fit-content;
  max-width: 90vw;
  overflow-wrap: anywhere;
  background: #302336;
  border: 1px solid #ffffff30;
  padding: 1rem 1.6rem;
  border-radius: 1.6rem;
  color: #fff;
  font-size: 1.6rem;
  z-index: 500;
  button {
    background: transparent;
    color: #ffacd4;
    min-height: 44px;
    padding-inline: 1rem;
    cursor: pointer;
  }
`;

export function Notices() {
  const items = useFavorites();
  const [previous, setPrevious] = useState(items);
  const [notice, setNotice] = useState(null);
  if (previous !== items) {
    setPrevious(items);
    const ids = new Set(items.map((item) => item.id));
    const removed = previous.find((item) => !ids.has(item.id));
    if (removed || items.length > previous.length) {
      setNotice({ text: removed ? "Removed from My List" : "Saved to My List", removed });
    }
  }
  useEffect(() => {
    const offline = () => setNotice({ text: "Waiting for internet…" });
    const online = () => setNotice({ text: "Back online" });
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    return () => {
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.removed ? 9000 : 3000);
    return () => clearTimeout(timer);
  }, [notice]);
  if (!notice) return null;
  return (
    <Banner role="status">
      {notice.text}
      {notice.removed && (
        <button
          onClick={() => {
            if (!isFavorite(notice.removed.id)) toggleFavorite(notice.removed);
            setNotice(null);
          }}
        >
          Undo
        </button>
      )}
    </Banner>
  );
}

export function RouteFailure() {
  const [offline] = useState(() => !navigator.onLine);
  useEffect(() => {
    if (!offline) return;
    const reload = () => window.location.reload();
    if (navigator.onLine) reload();
    else window.addEventListener("online", reload, { once: true });
    return () => window.removeEventListener("online", reload);
  }, [offline]);
  if (!offline) return <ErrorScreen />;
  return (
    <main style={{ padding: "20vh 6vw", textAlign: "center" }}>
      <h1 role="status">Waiting for internet…</h1>
      <p>This page will reopen when you’re back online.</p>
      <Link to="/">Back to Home</Link>
    </main>
  );
}
