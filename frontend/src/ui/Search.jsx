import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { PiMagnifyingGlassBold } from "react-icons/pi";

const SearchPanel = lazy(() => import("./SearchPanel"));

export default function Search() {
  // Once opened, retain the dialog trigger so focus can return to it.
  const [open, setOpen] = useState(null);
  const [input, setInput] = useState("");
  const location = useLocation();
  const initialQuery = location.pathname === "/search" ? new URLSearchParams(location.search).get("q") ?? "" : "";

  function changeOpen(next) {
    if (next && location.pathname === "/search") setInput(initialQuery);
    setOpen(next);
  }

  // "/" opens search on desktop unless the viewer is typing somewhere.
  useEffect(() => {
    function onKey(event) {
      const el = event.target;
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      event.preventDefault();
      changeOpen(true);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const trigger = (
    <button type="button" aria-label="Search" aria-haspopup="dialog" title="Search (/)">
      <PiMagnifyingGlassBold aria-hidden="true" />
    </button>
  );
  const button = <button {...trigger.props} onClick={() => changeOpen(true)} aria-busy={open} />;
  if (open === null) return button;
  return (
    <Suspense fallback={button}>
      <SearchPanel trigger={trigger} open={open} setOpen={changeOpen} input={input} setInput={setInput} />
    </Suspense>
  );
}
