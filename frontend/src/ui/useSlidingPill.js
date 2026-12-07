import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

// Drives a pill that rests on the active link and follows hover/focus.
export default function useSlidingPill() {
  const { pathname } = useLocation();
  const navRef = useRef(null);
  const pillRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(true);

  const moveTo = useCallback((el) => {
    const pill = pillRef.current;
    if (!pill) return;
    setHidden(!el);
    if (!el) return;
    pill.style.setProperty("--x", `${el.offsetLeft}px`);
    pill.style.setProperty("--w", `${el.offsetWidth}px`);
  }, []);

  const rest = useCallback(
    () => moveTo(navRef.current?.querySelector("a.active")),
    [moveTo]
  );

  // Skip the slide-in from 0 on first paint.
  useLayoutEffect(() => {
    rest();
    const raf = requestAnimationFrame(() => setReady(true));
    window.addEventListener("resize", rest);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", rest);
    };
  }, [pathname, rest]);

  const onHover = (e) => {
    const link = e.target.closest("a");
    if (link) moveTo(link);
  };

  return {
    navRef,
    pillRef,
    pillProps: { "data-ready": ready, "data-hidden": hidden, "aria-hidden": true },
    navProps: { onMouseOver: onHover, onFocus: onHover, onMouseLeave: rest, onBlur: rest },
  };
}
