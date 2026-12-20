import Artwork from "./Artwork";
import { useTitleDetails } from "../features/vod/useTmdb";
import { useState } from "react";
import { Link } from "react-router-dom";
import { PiPlayFill, PiPlus, PiCheck, PiShareNetwork, PiStarFill } from "react-icons/pi";
import styled from "styled-components";
import { ctaButton, pill } from "../styles/mixins";
import { toggleFavorite, useIsFavorite } from "../util/favorites";

const Panel = styled.section`
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  width: 100%;
  margin-top: calc(-1 * (var(--app-header-height) + env(safe-area-inset-top, 0px)));
  min-height: ${({ $art, $featured }) => (!$art ? "auto" : $featured ? "clamp(48rem,65svh,74rem)" : "clamp(42rem,56svh,66rem)")};
  padding: calc(12rem + env(safe-area-inset-top, 0px))
    max(var(--page-px), calc((100vw - var(--page-max)) / 2 + var(--page-px))) 5rem;
  align-items: flex-end;
  background: linear-gradient(115deg, #352134, #17121c);
  > img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 35%;
    z-index: -2;
    animation: reveal 0.35s ease-out;
  }
  @keyframes reveal {
    from {
      opacity: 0.45;
    }
    to {
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    > img {
      animation: none;
    }
  }
  /* Limit highlights behind the copy without darkening already dark artwork. */
  &:before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    mix-blend-mode: darken;
    background: linear-gradient(95deg, #887989, #b5abb9 38%, white 72%);
    @media (max-width: 768px) {
      background: linear-gradient(0deg, #77697a, #aca0ae 40%, white 74%);
    }
  }
  &:after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background:
      linear-gradient(to top, #17121c, rgba(23, 18, 28, 0.26) 34%, transparent 75%),
      linear-gradient(90deg, #100b17ed 0%, #100b17af 32%, transparent 78%);
  }
  article {
    min-width: 0;
    overflow-wrap: anywhere;
    width: min(50%, 68rem);
    overflow-wrap: anywhere;
  }
  h1 {
    font-size: clamp(3.6rem, 4.4vw, 6.8rem);
    line-height: 1.18;
    letter-spacing: -0.04em;
    overflow-wrap: anywhere;
  }
  small {
    display: inline-block;
    margin-bottom: 1.4rem;
    font-size: 1.25rem;
    border-radius: 2rem;
    padding: 0.6rem 1rem;
    background: #803b65cc;
  }
  p {
    margin-top: 1rem;
    line-height: 1.5;
    font-size: 1.45rem;
    color: #eee1ee;
  }
  .rating {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    color: #ffe3a4;
    font-weight: 600;
    margin-right: 1rem;
    svg {
      color: #ffd681;
    }
  }
  p.summary {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.8rem;
    margin-top: 1.8rem;
  }
  @media (max-width: 768px) {
    min-height: ${({ $art, $featured }) => (!$art ? "auto" : $featured ? "clamp(39rem,56svh,52rem)" : "clamp(34rem,49svh,48rem)")};
    padding: calc(12rem + env(safe-area-inset-top, 0px)) var(--page-px)
      ${({ $featured }) => ($featured ? "5rem" : "2rem")};
    &:after {
      background: linear-gradient(0deg, #17121c 0%, #17121ce0 24%, #17121c80 52%, transparent 82%);
    }
    article {
      width: 100%;
    }
    h1 {
      font-size: clamp(2.6rem, 7vw, 3.2rem);
      line-height: 1.32;
      display: -webkit-box;
      -webkit-line-clamp: ${({ $featured }) => ($featured ? 2 : "unset")};
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .rating {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      color: #ffe3a4;
      font-weight: 600;
      margin-right: 1rem;
      svg {
        color: #ffd681;
      }
    }
    p.summary {
      display: ${({ $featured }) => ($featured ? "none" : "-webkit-box")};
    }
    p {
      font-size: 1.3rem;
    }
    small {
      margin-bottom: 0.8rem;
    }
    nav {
      margin-top: 1.2rem;
    }
    nav > * {
      padding-inline: 1rem;
    }

    h1 {
      text-shadow: 0 1px 8px #160919;
    }
    small {
      background: #723455;
    }
  }
`;
const Primary = styled(Link)`
  ${ctaButton}
  border-radius: 3rem;
  min-height: 4.4rem;
  padding: 1.4rem 2.4rem;
  justify-content: center;
  svg {
    font-size: 1.7rem;
  }
`;
const Action = styled.button`
  ${pill}
  min-height:4.4rem;
  color: inherit;
  background: #36273bc9;
  padding: 1rem 1.2rem;
  svg {
    font-size: 1.7rem;
  }
`;

export default function Feature({ item: original, play, label, featured = false }) {
  const item = useTitleDetails(original);
  const saved = useIsFavorite(item.id);
  const [broken, setBroken] = useState([]);
  const [message, setMessage] = useState("");
  const { backdrop, rating, runtime, seasons } = item.tmdb || {};
  const art = [backdrop, item.tmdb?.poster, item.poster].find((src) => src && !broken.includes(src));
  const length = runtime
    ? [Math.floor(runtime / 60) && `${Math.floor(runtime / 60)}h`, runtime % 60 && `${runtime % 60}m`]
        .filter(Boolean)
        .join(" ")
    : seasons
      ? `${seasons} season${seasons === 1 ? "" : "s"}`
      : null;
  const providerTitle =
    item.title
      .split(" - ")
      .filter((part) => !part.includes("|"))
      .join(" - ") || item.title;
  const title =
    providerTitle.replace(/\s*\((?:english|hindi|tamil|telugu)(?:-[^)]*)?\)(?:\s*\(4K\))?$/i, "") ||
    providerTitle;
  const genre = item.genre
    ?.split("|")
    .map((text) => text.trim())
    .filter((text) => !/^(movies?|series)$/i.test(text))
    .join(" · ");
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: item.title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        setMessage("Link copied");
      }
    } catch (error) {
      if (error.name !== "AbortError") setMessage("Copy the link from your address bar");
    }
  }
  return (
    <Panel data-feature $art={art} $featured={featured}>
      <Artwork
        key={item.id}
        kind={art === backdrop ? "hero" : "poster"}
        src={art !== item.poster ? art : null}
        fetchPriority="high"
        onError={() => setBroken((previous) => [...previous, art])}
      >
        {item.poster && !broken.includes(item.poster) && (
          <img
            key={item.poster}
            fetchPriority="high"
            decoding="async"
            src={item.poster}
            alt=""
            onError={() => setBroken((previous) => [...previous, item.poster])}
          />
        )}
      </Artwork>
      <article aria-live="polite">
        {featured && <small>Newly added</small>}
        <h1>{featured ? <Link viewTransition to={item.url}>{title}</Link> : title}</h1>
        <p>
          {rating && (
            <span className="rating" aria-label={`TMDB rating ${rating} out of 10`}>
              <PiStarFill aria-hidden="true" />
              {rating}/10
            </span>
          )}
          {[item.type === "series" ? "Series" : "Movie", item.year, length, genre]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {item.description && <p className="summary">{item.description}</p>}
        <nav aria-label="Title actions">
          {play && (
            <Primary data-start to={play} viewTransition>
              <PiPlayFill />
              {label}
            </Primary>
          )}
          <Action aria-pressed={saved} onClick={() => toggleFavorite(original)}>
            {saved ? <PiCheck /> : <PiPlus />} My List
          </Action>
          {!featured && (
            <Action aria-label="Share" onClick={share}>
              <PiShareNetwork />
            </Action>
          )}
        </nav>
        {message && <p role="status">{message}</p>}
      </article>
    </Panel>
  );
}
