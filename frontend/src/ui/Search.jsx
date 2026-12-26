import { useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { PiMagnifyingGlassBold } from "react-icons/pi";

export default function Search() {
  const navigate = useNavigate();

  // "/" opens search on desktop unless the viewer is typing somewhere.
  useEffect(() => {
    function onKey(event) {
      const el = event.target;
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      event.preventDefault();
      const field = document.querySelector("[data-search-page]");
      if (field) field.focus();
      else navigate("/search", { viewTransition: true });
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [navigate]);

  return (
    <NavLink viewTransition to="/search" title="Search (/)">
      <PiMagnifyingGlassBold aria-hidden="true" />
      <span>Search</span>
    </NavLink>
  );
}
