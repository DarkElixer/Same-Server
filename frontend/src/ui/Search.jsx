import { Link, useLocation, useNavigate } from "react-router-dom";
import { PiMagnifyingGlassBold, PiX } from "react-icons/pi";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import { useDebounce } from "../hooks/useDebounce";
import { getVodItemBySearch } from "../services/apiVod";
import { replaceSpecialChars } from "../util/helper";

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  min-width: 4.4rem;
  min-height: 4.4rem;
  padding-inline: 1.1rem;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: 1rem;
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

const SearchRoot = styled.div`
  @media (min-width: 769px) {
    position: relative;
  }
`;

const Panel = styled.div`
  position: absolute;
  top: calc(100% + 0.8rem);
  right: 0;
  width: min(42rem, calc(100vw - 3.2rem));
  max-height: min(48rem, calc(100dvh - 9rem));
  overflow: auto;
  padding: 1rem;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: 1.4rem;
  background: #171522;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);

  @media (max-width: 768px) {
    left: var(--page-px);
    right: var(--page-px);
    width: auto;
  }
`;

const Form = styled.form`
  display: flex;
  gap: 0.6rem;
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

const Suggestions = styled.ul`
  list-style: none;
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
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const debouncedQuery = useDebounce(input.trim(), 300);

  const { data } = useQuery({
    queryKey: ["searchSuggestions", debouncedQuery],
    queryFn: ({ signal }) => getVodItemBySearch("vod", debouncedQuery, 1, signal),
    enabled: open && debouncedQuery.length > 1 && debouncedQuery === input.trim(),
  });

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

    function handlePointer(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointer);
    return () => document.removeEventListener("pointerdown", handlePointer);
  }, [open]);

  function handleSubmit(event) {
    event.preventDefault();
    const query = input.trim();
    if (!query) return;
    setOpen(false);
    triggerRef.current?.focus();
    navigate(`/search?q=${encodeURIComponent(query)}`);
  }

  const suggestions = debouncedQuery === input.trim() ? data?.data?.slice(0, 6) ?? [] : [];

  return (
    <SearchRoot
      ref={containerRef}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? "catalog-search" : undefined}
        onClick={() => {
          if (!open && location.pathname === "/search") {
            setInput(new URLSearchParams(location.search).get("q") ?? "");
          }
          setOpen(!open);
        }}
      >
        <PiMagnifyingGlassBold aria-hidden="true" />
        Search
      </Button>
      {open && (
        <Panel id="catalog-search">
          <Form role="search" onSubmit={handleSubmit}>
            <Input
              ref={inputRef}
              type="search"
              aria-label="Search movies and series"
              placeholder="Movies or series"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <Button type="submit" aria-label="Show search results">
              <PiMagnifyingGlassBold aria-hidden="true" />
            </Button>
            <Button type="button" aria-label="Close search" onClick={() => {
              setOpen(false);
              triggerRef.current?.focus();
            }}>
              <PiX aria-hidden="true" />
            </Button>
          </Form>
          {suggestions.length > 0 && (
            <Suggestions aria-label="Suggested titles">
              {suggestions.map((item) => {
                const movie = item.is_series === "0";
                const title = replaceSpecialChars(item.name);
                return (
                  <li key={item.id}>
                    <Link
                      to={movie ? `/movie/play/${title}-${item.id}` : `/series/${title}-${item.screenshots}-${item.id}`}
                      onClick={() => {
                        setOpen(false);
                        triggerRef.current?.focus();
                      }}
                    >
                      {item.name}
                      <span>{movie ? "Movie" : "Series"}</span>
                    </Link>
                  </li>
                );
              })}
            </Suggestions>
          )}
        </Panel>
      )}
    </SearchRoot>
  );
}

export default Search;
