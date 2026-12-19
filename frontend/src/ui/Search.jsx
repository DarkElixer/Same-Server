import { Shape } from "./PageSkeletons";
import VodRow from "../features/homepage/VodRow";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { PiMagnifyingGlassBold, PiX } from "react-icons/pi";
import { useEffect, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import { useDebounce } from "../hooks/useDebounce";
import { getVodItemBySearch } from "../services/apiVod";
import { catalogItem } from "../util/catalog";

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  min-width: 4.4rem;
  min-height: 4.4rem;
  padding-inline: 1.1rem;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: 3rem;
  @media (max-width: 1020px) {
    span {
      display: none;
    }
  }
  background: ${({ theme }) => theme.colors.surface};
  color: inherit;
  cursor: pointer;
  font-size: 1.35rem;
  font-weight: 700;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }

  svg {
    flex: none;
    font-size: 1.7rem;
  }
`;

const Backdrop = styled(Dialog.Backdrop)`
  position: fixed;
  inset: 0;
  z-index: 2200;
  background: rgba(5, 4, 12, 0.6);
`;

const Popup = styled(Dialog.Popup)`
  position: fixed;
  z-index: 2201;
  top: 9rem;
  left: 50%;
  transform: translateX(-50%);
  width: min(72rem, calc(100vw - 3.2rem));
  @media (max-width: 600px) {
    width: 100%;
    top: 0;
    max-height: 100dvh;
    min-height: 100dvh;
    padding-top: calc(1.6rem + env(safe-area-inset-top, 0px));
    border-radius: 0;
  }
  max-height: calc(100dvh - 12rem);
  overflow: auto;
  padding: 1rem;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: 1.4rem;
  background: #17121c;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
`;

const Input = styled.input`
  width: 100%;
  min-width: 0;
  padding: 0.7rem 1rem;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: 0.9rem;
  background: ${({ theme }) => theme.colors.background};
  color: inherit;
  font: inherit;
  font-size: 1.6rem;

  &::placeholder {
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const Form = styled.form`
  display: flex;
  gap: 0.6rem;
`;

const Suggestions = styled.ul.attrs({ "data-reveal": "" })`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 25rem), 1fr));
  img {
    width: 5.4rem;
    aspect-ratio: 2/3;
    object-fit: cover;
    border-radius: 0.8rem;
  }
  div {
    flex: 1;
    overflow-wrap: anywhere;
  }
  div span {
    display: block;
    margin-top: 0.5rem;
  }
  margin-top: 0.8rem;

  a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-height: 4.4rem;
    padding: 0.7rem 0.9rem;
    border-radius: 0.8rem;
    font-size: 1.4rem;
    line-height: 1.35;
  }

  a:hover,
  a:focus-visible {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }

  span {
    flex: none;
    color: ${({ theme }) => theme.colors.accentSoft};
    font-size: 1.2rem;
  }
`;

function Search() {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const debouncedQuery = useDebounce(input.trim(), 300);

  const { data, isLoading } = useQuery({
    queryKey: ["searchSuggestions", debouncedQuery],
    queryFn: ({ signal }) => getVodItemBySearch("vod", debouncedQuery, 1, signal),
    enabled: open && debouncedQuery.length > 1 && debouncedQuery === input.trim(),
  });

  // "/" opens search on desktop unless the viewer is typing somewhere.
  useEffect(() => {
    function onKey(event) {
      const el = event.target;
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      event.preventDefault();
      openSearch();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function openSearch() {
    if (location.pathname === "/search") {
      setInput(new URLSearchParams(location.search).get("q") ?? "");
    }
    setOpen(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const query = input.trim();
    if (!query) return;
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(query)}`);
  }

  const suggestions = debouncedQuery === input.trim() ? (data?.data?.slice(0, 6) ?? []) : [];

  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? openSearch() : setOpen(false))}>
      <Dialog.Trigger aria-label="Search" title="Search (/)">
        <PiMagnifyingGlassBold aria-hidden="true" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Backdrop />
        <Popup
          onClick={(event) => {
            if (event.target.closest("a")) setOpen(false);
          }}
        >
          <Dialog.Title
            style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}
          >
            Search movies and series
          </Dialog.Title>
          <Form role="search" onSubmit={handleSubmit}>
            <Input
              type="search"
              aria-label="Search movies and series"
              placeholder="Movies or series"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <Button type="submit" aria-label="Show search results">
              <PiMagnifyingGlassBold aria-hidden="true" />
            </Button>
            <Dialog.Close
              render={
                <Button type="button" aria-label="Close search">
                  <PiX aria-hidden="true" />
                </Button>
              }
            />
          </Form>
          {!input.trim() && <VodRow title="Newly added" categoryId="*" />}
          {isLoading && (
            <Suggestions role="status" aria-label="Searching titles">
              {[0, 1, 2].map((i) => <Shape as="li" key={i} $height="8rem" style={{ marginBlock: "1rem" }} />)}
            </Suggestions>
          )}
          {suggestions.length > 0 && (
            <Suggestions aria-label="Suggested titles">
              {suggestions.map((item) => {
                const movie = item.is_series === "0";
                return (
                  <li key={item.id}>
                    <Link viewTransition to={catalogItem(item).url} onClick={() => setOpen(false)}>
                      {item.screenshot_uri && <img src={catalogItem(item).poster} alt="" />}
                      <div>
                        {item.name}
                        <span>{movie ? "Movie" : "Series"}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </Suggestions>
          )}
        </Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default Search;
