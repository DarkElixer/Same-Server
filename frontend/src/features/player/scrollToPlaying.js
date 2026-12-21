// Layout coordinates stay aligned with the list even in rotated fullscreen.
export function scrollToPlaying(area, active, inset = 0) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  area.scrollTo({
    top: active.offsetTop - (area.clientHeight + inset - active.offsetHeight) / 2,
    behavior: reduced ? "instant" : "smooth",
  });
}
