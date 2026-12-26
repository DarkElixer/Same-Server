import { useLocation } from "react-router-dom";
import { useRef, useEffect, useLayoutEffect, useState } from "react";
import styled from "styled-components";
import { PiCaretLeft, PiCaretRight } from "react-icons/pi";
import { Row } from "./homeRowStyles";

const Frame = styled.div`
  position: relative;
  button[data-slide] {
    position: absolute;
    top: 43%;
    z-index: 110;
    width: 4.4rem;
    height: 4.4rem;
    border-radius: 50%;
    background: var(--surface-raised);
    color: inherit;
    font-size: 2rem;
    border: 1px solid var(--line);
    cursor: pointer;
    display: grid;
    place-items: center;
    opacity: 0;
    pointer-events: none;
    @media (prefers-reduced-motion: no-preference) {
      transition: opacity 200ms var(--ease-out), scale 180ms var(--ease-out);
    }
  }
  &:hover button[data-slide],
  button[data-slide]:focus-visible {
    opacity: 1;
    pointer-events: auto;
  }
  [data-slide="next"] {
    right: -2rem;
  }
  [data-slide="previous"] {
    left: -2rem;
  }
  @media (max-width: 768px), (any-hover: none) {
    button[data-slide] {
      display: none;
    }
  }
`;
const offsets = new Map();

export default function Rail({ children, title, portrait }) {
  const ref = useRef(null);
  const { key } = useLocation();
  useLayoutEffect(() => {
    const row = ref.current;
    const entry = JSON.stringify([key, title]);
    if (offsets.has(entry)) row.scrollLeft = offsets.get(entry);
    return () => {
      if (row.scrollLeft > 0) offsets.set(entry, row.scrollLeft);
      else offsets.delete(entry);
      if (offsets.size > 100) offsets.delete(offsets.keys().next().value);
    };
  }, [key, title]);
  const [edges, setEdges] = useState({ previous: false, next: false });
  useEffect(() => {
    const row = ref.current;
    function measure() {
      setEdges({
        previous: row.scrollLeft > 1,
        next: row.scrollWidth - row.clientWidth - row.scrollLeft > 1,
      });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    row.addEventListener("scroll", measure);
    return () => {
      row.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [children.length]);
  function move(direction) {
    const row = ref.current;
    row.scrollBy({
      left: direction * row.clientWidth,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  return (
    <Frame>
      <Row ref={ref} data-rail={title} data-portrait={portrait}>
        {children}
      </Row>
      {edges.previous && (
        <button data-slide="previous" aria-label={`Previous ${title}`} onClick={() => move(-1)}>
          <PiCaretLeft />
        </button>
      )}
      {edges.next && (
        <button data-slide="next" aria-label={`Next ${title}`} onClick={() => move(1)}>
          <PiCaretRight />
        </button>
      )}
    </Frame>
  );
}
