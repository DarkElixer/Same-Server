import TitlePoster from "../../ui/TitlePoster";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "react-router-dom";
import styled from "styled-components";
import { spotlightFrame } from "../../styles/mixins";
import { useInView } from "react-intersection-observer";
import { PiCaretLeft, PiCaretRight } from "react-icons/pi";
import Feature from "../../ui/Feature";
import { getProgress } from "../../util/continueWatching";
import { catalogItem } from "../../util/catalog";

const Stage = styled.div`
  position: relative;
  touch-action: pan-y pinch-zoom;
  isolation: isolate;
  overflow: hidden;
  ${spotlightFrame}
  background: ${({ theme }) => theme.colors.surface};

  [data-feature] {
    margin-top: 0;
    padding: clamp(2rem, 3.4vw, 4.4rem);
    padding-bottom: clamp(2rem, 3.4vw, 4.4rem);
  }
  @media (max-width: 950px) {
    [data-feature] {
      padding-bottom: 4.8rem;
    }
  }
  [data-slide-state] [data-feature],
  [data-slide-state] [data-feature] > img:not([data-ready]) {
    animation: none;
  }
  /* Share one stacking context so both titles sit above the artwork and shading. */
  [data-slide-state] [data-feature] {
    isolation: auto;
    background: transparent;
  }
  [data-slide-state="pending"] {
    position: absolute;
    inset: 0;
    pointer-events: none;
    [data-feature] {
      height: 100%;
    }
    [data-feature] > img {
      z-index: -3;
    }
    [data-feature]::before,
    [data-feature]::after {
      visibility: hidden;
    }
    article {
      opacity: 0;
    }
  }
  [data-picks] {
    z-index: 2;
  }
  @media (prefers-reduced-motion: no-preference) {
    [data-motion] {
      --blend: 0;
      --ease: cubic-bezier(0.32, 0.08, 0.24, 1);
    }
    [data-motion="drag"][data-loaded] {
      --blend: var(--drag, 0);
      article {
        transition:
          transform 95ms linear,
          opacity 95ms linear;
      }
    }
    [data-motion="slide"] {
      --blend: 1;
      --lag: 85ms;
    }
    [data-slide-state="active"] [data-feature] > img {
      /* The mask travels 75% and the image travels 50%, including a 25% soft edge. */
      transform: translate3d(calc(-50% * var(--direction) * var(--blend)), 0, 0);
      mask-image: linear-gradient(var(--edge), black 57.142857%, transparent 71.428571%);
      mask-size: 175% 100%;
      mask-repeat: no-repeat;
      mask-position: calc(50% + var(--direction) * (var(--blend) * 100% - 50%)) 0;
    }
    [data-slide-state="pending"] [data-feature] > img {
      /* Keep an opaque, full-width image underneath the moving edge. */
      transform-origin: calc(50% - var(--direction) * 50%) center;
      transform: scale(calc(1.18 - var(--blend) * 0.18));
    }
    [data-slide-state="active"] article {
      transform: translate3d(calc(-100% * var(--direction) * var(--blend)), 0, 0);
      opacity: clamp(0, 1 - var(--blend) * 2, 1);
    }
    [data-slide-state="pending"] article {
      transform: translate3d(calc(100% * var(--direction) * (1 - var(--blend))), 0, 0);
      opacity: clamp(0, var(--blend) * 2 - 0.65, 1);
    }
    [data-motion="slide"],
    [data-motion="return"] {
      [data-feature] > img {
        transition:
          transform var(--duration) var(--ease),
          mask-position var(--duration) var(--ease);
      }
      article {
        transition:
          transform var(--duration) var(--ease) var(--lag, 0ms),
          opacity var(--duration) var(--ease) var(--lag, 0ms);
      }
    }
  }
`;
const Picks = styled.div`
  position: absolute;
  bottom: clamp(2rem, 3.4vw, 4.4rem);
  right: clamp(2rem, 3.4vw, 4.4rem);
  html[data-tv] & {
    bottom: 2rem;
  }
  display: flex;
  gap: 0.8rem;
  align-items: center;
  button {
    cursor: pointer;
    display: grid;
    place-items: center;
    color: white;
    background: var(--scrim);
    border: 0;
    width: 4.4rem;
    height: 4.4rem;
    border-radius: 50%;
    font-size: 2rem;
  }
  button > svg {
    pointer-events: none;
  }
  button[data-pick] {
    position: relative;
    width: clamp(4.6rem, 5vw, 8rem);
    height: auto;
    aspect-ratio: 3/4;
    overflow: hidden;
    border-radius: 1.4rem;
    border: 2px solid transparent;
    opacity: 0.6;
    transition:
      opacity 220ms var(--ease-out),
      border-color 220ms var(--ease-out),
      scale 180ms var(--ease-out);
  }
  button[data-pick]:hover,
  button[aria-pressed="true"] {
    opacity: 1;
  }
  button[aria-pressed="true"] {
    border-color: white;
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
    > button:not([data-pick]) {
      display: none;
    }
    button[data-pick] {
      border: 0;
      background: none;
      width: 2.4rem;
      height: 4.4rem;
      aspect-ratio: auto;
      opacity: 1;
      transition: width 260ms var(--ease-out);
    }
    button[data-pick]::before {
      content: "";
      width: 0.7rem;
      height: 0.7rem;
      border-radius: 1rem;
      background: rgba(255, 255, 255, 0.4);
      transition:
        width 260ms var(--ease-out),
        background-color 260ms var(--ease-out);
    }
    button[aria-pressed="true"] {
      width: 3.6rem;
    }
    button[aria-pressed="true"]::before {
      width: 2rem;
      background: white;
    }
    button[data-pick] > span {
      display: none;
    }
  }
`;
// Keep the outgoing panel mounted until the replacement has decoded.
function Slides({ current, direction, preview, returning, setPreview }) {
  const [shown, setShown] = useState(current);
  const [transition, setTransition] = useState(null);
  const [ready, setReady] = useState(null);
  const container = useRef(null);
  const requested = shown.id !== current.id ? current : null;
  const pending = transition?.item ?? requested ?? preview;
  const motion = transition ? "slide" : returning ? "return" : preview ? "drag" : "idle";

  const pendingId = pending?.id;
  useEffect(() => {
    if (!pendingId) return;
    // A missing or stalled image should never lock the carousel.
    const timer = setTimeout(() => setReady(pendingId), 1800);
    return () => clearTimeout(timer);
  }, [pendingId]);

  useLayoutEffect(() => {
    if (!requested || transition || requested.id !== ready) return;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 480;
    setTransition({ item: requested, direction, duration });
  }, [requested, ready, direction, transition]);

  useEffect(() => {
    if (!transition) return;
    const panel = container.current.querySelector('[data-slide-state="pending"] article');
    function finish(event) {
      if (event && (event.target !== panel || event.propertyName !== "transform")) return;
      clearTimeout(timer);
      const active = container.current.querySelector('[data-slide-state="active"]');
      const focusIndex = [...active.querySelectorAll("a, button")].indexOf(document.activeElement);
      setPreview(null);
      setShown(transition.item);
      setTransition(null);
      setReady(null);
      if (focusIndex !== -1) {
        const next = container.current.querySelector('[data-slide-state="pending"]');
        requestAnimationFrame(() =>
          next.querySelectorAll("a, button")[focusIndex]?.focus({ preventScroll: true }),
        );
      }
    }
    // A full-width drag or reduced motion may leave no distance to animate.
    const timer = setTimeout(finish, transition.duration ? transition.duration + 165 : 0);
    panel.addEventListener("transitionend", finish);
    return () => {
      panel.removeEventListener("transitionend", finish);
      clearTimeout(timer);
    };
  }, [transition, setPreview]);

  const active = requested ? shown : current;
  return (
    <div
      ref={container}
      data-motion={motion}
      data-loaded={pending && ready === pending.id ? "" : undefined}
      style={{
        "--direction": transition?.direction ?? direction,
        "--edge": (transition?.direction ?? direction) === 1 ? "to right" : "to left",
        "--duration": (transition?.duration ?? 200) + "ms",
      }}
    >
      {[active, pending].filter(Boolean).map((item) => (
        <div
          key={item.id}
          data-slide-state={item === pending ? "pending" : "active"}
          inert={item !== active}
          onLoadCapture={
            item === pending
              ? async (event) => {
                  const image = event.target;
                  if (!image.matches("img")) return;
                  try {
                    await image.decode?.();
                  } catch {
                    if (!image.naturalWidth) return;
                  }
                  if (image.closest('[data-slide-state="pending"]') && image.isConnected) setReady(item.id);
                }
              : undefined
          }
        >
          <Feature
            featured
            item={item}
            play={item.play || item.url}
            label={item.play ? (getProgress(item.play) ? "Resume" : "Play now") : "View episodes"}
          />
        </div>
      ))}
    </div>
  );
}

const dotsOnly = window.matchMedia("(max-width: 950px)");
function subscribeToWidth(update) {
  dotsOnly.addListener(update);
  return () => dotsOnly.removeListener(update);
}

export default function Spotlight({ records }) {
  const hidePreviews = useSyncExternalStore(subscribeToWidth, () => dotsOnly.matches);
  const [params, setParams] = useSearchParams();
  const start = useRef(null);
  const { ref, inView } = useInView({ fallbackInView: true });
  const [reducedMotion] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [preview, setPreview] = useState(null);
  const [returning, setReturning] = useState(false);
  useEffect(() => {
    if (!returning) return;
    const timer = setTimeout(() => {
      setPreview(null);
      setReturning(false);
    }, 200);
    return () => clearTimeout(timer);
  }, [returning]);
  const [hidden, setHidden] = useState(document.hidden);
  const [automatic, setAutomatic] = useState(null);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const [direction, setDirection] = useState(1);
  const choices = records
    .filter((record) => record.screenshot_uri)
    .slice(0, 5)
    .map(catalogItem);
  if (!choices.length && records.length) choices.push(catalogItem(records[0]));
  const selection = params.toString();
  const pick = automatic?.selection === selection ? automatic.id : params.get("pick");
  const index = Math.max(
    0,
    choices.findIndex((item) => item.id === pick),
  );
  const current = choices[index];
  const nextId = choices[(index + 1) % choices.length]?.id;
  const rotating = inView && !reducedMotion && !hidden && !hovered && !focused && !touching;
  useEffect(() => {
    if (!rotating || !nextId || nextId === current?.id) return;
    const timer = setTimeout(() => {
      setDirection(1);
      setAutomatic({ selection, id: nextId });
    }, 5000);
    return () => clearTimeout(timer);
  }, [rotating, current?.id, nextId, selection]);

  if (!current) return null;
  function choose(i) {
    if (i === index || choices.length < 2) return;
    setReturning(false);
    setDirection(i > index ? 1 : -1);
    const next = new URLSearchParams(params);
    next.set("pick", choices[(i + choices.length) % choices.length].id);
    setAutomatic({ selection, id: next.get("pick") });
    setParams(next, { replace: true, preventScrollReset: true });
  }
  function swipe(e) {
    if (!start.current) return;
    const dx = e.changedTouches[0].clientX - start.current.clientX;
    const dy = e.changedTouches[0].clientY - start.current.clientY;
    start.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      choose(index + (dx < 0 ? 1 : -1));
    } else if (preview) setReturning(true);
  }
  function drag(event) {
    if (!start.current || event.touches.length !== 1) return;
    const dx = event.touches[0].clientX - start.current.clientX;
    const dy = event.touches[0].clientY - start.current.clientY;
    if (!preview && (Math.abs(dx) < 4 || Math.abs(dx) < Math.abs(dy) * 1.4)) return;
    const step = dx < 0 ? 1 : -1;
    const target = choices[(index + step + choices.length) % choices.length];
    if (preview?.id !== target.id) {
      setDirection(step);
      setPreview(target);
    }
    const progress = Math.min(1, Math.abs(dx) / event.currentTarget.clientWidth);
    event.currentTarget.style.setProperty("--drag", String(progress));
  }
  return (
    <Stage
      ref={ref}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      role="region"
      aria-label="Featured titles"
      onTouchStart={(e) => {
        setTouching(true);
        if (
          preview ||
          choices.length < 2 ||
          e.touches.length !== 1 ||
          e.currentTarget.querySelector('[data-slide-state="pending"]')
        ) {
          start.current = null;
          if (preview) setReturning(true);
          return;
        }
        start.current = e.touches[0];
      }}
      onTouchMove={drag}
      onTouchEnd={(event) => {
        setTouching(false);
        swipe(event);
      }}
      onTouchCancel={() => {
        start.current = null;
        if (preview) setReturning(true);
        setTouching(false);
      }}
      onKeyDown={(e) => {
        if (e.defaultPrevented) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          choose(index + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <Slides
        current={current}
        direction={direction}
        preview={preview}
        returning={returning}
        setPreview={setPreview}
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
