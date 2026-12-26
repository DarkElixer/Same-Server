import { useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

// Keeps a pill under the active link.
export default function useSlidingPill() {
  const { pathname } = useLocation();
  const navRef = useRef(null);
  const pillRef = useRef(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const pill = pillRef.current;
    if (!nav) return; // The TV layout has its own navigation.
    function rest() {
      const link = nav.querySelector("a.active");
      pill.hidden = !link;
      if (!link) return;
      pill.style.width = `${link.offsetWidth}px`;
      pill.style.transform = `translateX(${link.offsetLeft}px)`;
    }
    rest();
    // Skip the slide-in from 0 on first paint.
    const raf = requestAnimationFrame(() => setReady(true));
    // Labels change width when the web font arrives.
    const observer = new ResizeObserver(rest);
    observer.observe(nav);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [pathname]);

  return { navRef, pillRef, pillProps: { "data-ready": ready, "aria-hidden": true } };
}
