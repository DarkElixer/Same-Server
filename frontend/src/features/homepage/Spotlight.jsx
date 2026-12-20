import TitlePoster from "../../ui/TitlePoster";
import { useRef, useSyncExternalStore } from "react";
import { useSearchParams } from "react-router-dom";
import styled from "styled-components";
import { PiCaretLeft, PiCaretRight } from "react-icons/pi";
import Feature from "../../ui/Feature";
import { getProgress } from "../../util/continueWatching";
import { catalogItem } from "../../util/catalog";

const Stage = styled.div`
  position: relative;
  touch-action: pan-y pinch-zoom;
`;
const Picks = styled.div`
  position: absolute;
  bottom: 5rem;
  right: max(var(--page-px), calc((100% - var(--page-max)) / 2 + var(--page-px)));
  display: flex;
  gap: 0.8rem;
  align-items: center;
  button {
    cursor: pointer;
    display: grid;
    place-items: center;
    color: white;
    background: #190d21aa;
    border: 1px solid #ffffff55;
    width: 4.4rem;
    height: 4.4rem;
    border-radius: 50%;
    font-size: 2rem;
  }
  button[data-pick] {
    position: relative;
    width: clamp(4.6rem, 5vw, 8rem);
    height: auto;
    aspect-ratio: 3/4;
    overflow: hidden;
    border-radius: 1rem;
    border: 2px solid transparent;
    opacity: 0.68;
  }
  button[data-pick]:hover,
  button[aria-pressed="true"] {
    opacity: 1;
    border-color: #f2a4d1;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  @media (max-width: 950px) {
    left: 0;
    right: 0;
    bottom: 0;
    justify-content: center;
    gap: 0;
    button {
      background: none;
      border: none;
    }
    button[data-pick] {
      border: 0;
      width: 3.4rem;
      height: 4.4rem;
      aspect-ratio: auto;
    }
    button[data-pick]::before {
      content: "";
      width: 0.7rem;
      height: 0.7rem;
      border-radius: 1rem;
      background: #ffffff99;
    }
    button[aria-pressed="true"]::before {
      width: 2.4rem;
      background: #f2a4d1;
    }
    button[data-pick] > span {
      display: none;
    }
  }
`;
const dotsOnly = window.matchMedia("(max-width: 950px)");
function subscribeToWidth(update) {
  dotsOnly.addListener(update);
  return () => dotsOnly.removeListener(update);
}

export default function Spotlight({ records }) {
  const hidePreviews = useSyncExternalStore(subscribeToWidth, () => dotsOnly.matches);
  const [params, setParams] = useSearchParams();
  const start = useRef(null);
  const choices = records
    .filter((record) => record.screenshot_uri)
    .slice(0, 5)
    .map(catalogItem);
  if (!choices.length && records.length) choices.push(catalogItem(records[0]));
  const index = Math.max(
    0,
    choices.findIndex((item) => item.id === params.get("pick")),
  );
  const current = choices[index];
  if (!current) return null;
  function choose(i) {
    const next = new URLSearchParams(params);
    next.set("pick", choices[(i + choices.length) % choices.length].id);
    setParams(next, { replace: true, preventScrollReset: true });
  }
  function swipe(e) {
    if (!start.current) return;
    const dx = e.changedTouches[0].clientX - start.current.clientX;
    const dy = e.changedTouches[0].clientY - start.current.clientY;
    start.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) choose(index + (dx < 0 ? 1 : -1));
  }
  return (
    <Stage
      role="region"
      aria-label="Featured titles"
      onTouchStart={(e) => {
        start.current = e.touches.length === 1 ? e.touches[0] : null;
      }}
      onTouchEnd={swipe}
      onKeyDown={(e) => {
        if (e.defaultPrevented) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          choose(index + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <Feature
        featured
        item={current}
        play={current.play || current.url}
        label={current.play ? (getProgress(current.play) ? "Resume" : "Play now") : "View episodes"}
      />
      {choices.length > 1 && (
        <Picks data-picks>
          <button aria-label="Previous feature" onClick={() => choose(index - 1)}>
            <PiCaretLeft />
          </button>
          {choices.map((item, i) => (
            <button
              key={item.id}
              aria-pressed={index === i}
              data-pick
              aria-label={`Feature ${item.title}`}
              onClick={() => choose(i)}
            >
              {!hidePreviews && <TitlePoster item={item} mini preview />}
            </button>
          ))}
          <button aria-label="Next feature" onClick={() => choose(index + 1)}>
            <PiCaretRight />
          </button>
        </Picks>
      )}
    </Stage>
  );
}
