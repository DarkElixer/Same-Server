import Artwork from "./Artwork";
import { useTitleDetails } from "../features/vod/useTmdb";
import { useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { PiPlayFill, PiPlus, PiCheck, PiShareNetwork, PiStarFill } from "react-icons/pi";
import styled, { css } from "styled-components";
import { ctaButton, pill, titleHero, titleTextFade } from "../styles/mixins";
import { toggleFavorite, useIsFavorite } from "../util/favorites";

/* An upright screen shows only a blown-up slice of a wide picture, so title pages use the poster there. */
const uprightQuery = "(orientation: portrait) and (max-width: 1024px)";
const upright = window.matchMedia(uprightQuery);
function subscribeUpright(update) {
  upright.addListener(update);
  return () => upright.removeListener(update);
}

const artwork = css`
  > img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 35%;
    z-index: -2;
    animation: reveal 460ms var(--ease-out);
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
`;

/* Title pages pin the artwork here, so the text and the sheet below scroll over it. */
const Backdrop = styled.div`
  position: sticky;
  isolation: isolate;
  top: 0;
  height: 100svh;
  margin-top: calc(-1 * (var(--app-header-height) + env(safe-area-inset-top, 0px)));
  margin-bottom: -100svh;
  background: ${({ theme }) => theme.colors.surface};
  ${artwork}
  @media ${uprightQuery} {
    background: ${({ theme }) => theme.colors.background};
    > img {
      height: auto;
      max-height: 100%;
      aspect-ratio: 2 / 3;
      object-position: center top;
      mask-image: linear-gradient(black 55%, transparent);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    position: relative;
  }
`;
const Panel = styled.section`
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  width: 100%;
  margin-top: calc(-1 * (var(--app-header-height) + env(safe-area-inset-top, 0px)));
  min-height: var(--title-hero, ${({ $art }) => ($art ? "clamp(48rem,65svh,74rem)" : "auto")});
  padding: calc(12rem + env(safe-area-inset-top, 0px))
    max(var(--page-px), calc((100vw - var(--page-max)) / 2 + var(--page-px))) 7rem;
  align-items: flex-end;
  background: ${({ theme }) => theme.colors.surface};
  ${artwork}
  &:after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background:
      linear-gradient(to top, rgba(15, 15, 17, 0.88), rgba(15, 15, 17, 0.4) 40%, transparent 75%),
      linear-gradient(90deg, rgba(15, 15, 17, 0.85), rgba(15, 15, 17, 0.6) 32%, transparent 72%);
  }
  article {
    min-width: 0;
    overflow-wrap: anywhere;
    width: min(50%, 68rem);
    overflow-wrap: anywhere;
  }
  h1 {
    font-size: clamp(3.6rem, 4vw, 6rem);
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.02em;
    overflow-wrap: anywhere;
  }
  small {
    display: inline-block;
    margin-bottom: 1.2rem;
    font-size: 1.25rem;
    font-weight: 700;
    border-radius: 2rem;
    padding: 0.6rem 1.2rem;
    background: ${({ theme }) => theme.colors.tint};
    color: ${({ theme }) => theme.colors.accentSoft};
  }
  p {
    margin-top: 1rem;
    line-height: 1.5;
    font-size: 1.6rem;
    color: rgba(255, 255, 255, 0.86);
  }
  .rating {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-weight: 700;
    margin-right: 1rem;
    svg {
      color: ${({ theme }) => theme.colors.gold};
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
    min-height: var(--title-hero, ${({ $art }) => ($art ? "clamp(39rem,56svh,52rem)" : "auto")});
    padding: calc(12rem + env(safe-area-inset-top, 0px)) var(--page-px) 5rem;
    &:after {
      background: linear-gradient(0deg, rgba(15, 15, 17, 0.94), rgba(15, 15, 17, 0.8) 36%, transparent 82%);
    }
    article {
      width: 100%;
    }
    h1 {
      font-size: clamp(2.8rem, 8vw, 3.6rem);
      line-height: 1.15;
      display: -webkit-box;
      -webkit-line-clamp: ${({ $featured }) => ($featured ? 2 : "unset")};
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    p.summary {
      display: ${({ $featured }) => ($featured ? "none" : "-webkit-box")};
    }
    p {
      font-size: 1.4rem;
    }
    small {
      margin-bottom: 0.8rem;
    }
    nav {
      margin-top: 1.2rem;
    }
  }
  ${({ $featured }) =>
    !$featured &&
    css`
      ${titleHero}
      ${titleTextFade}
      margin-top: 0;
      background: none;
      /* A clipped box counts as a scroller, which would capture the text fade. */
      overflow: visible;
    `}
`;
const Primary = styled(Link)`
  ${ctaButton}
  svg {
    font-size: 1.7rem;
  }
`;
const Action = styled.button`
  ${pill}
  min-height: 5.2rem;
  border-color: transparent;
  color: white;
  background: var(--scrim);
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
  const tall = useSyncExternalStore(subscribeUpright, () => upright.matches) && !featured;
  const art = [tall && item.tmdb?.poster, backdrop, item.tmdb?.poster, item.poster].find((src) => src && !broken.includes(src));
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
  const image = (
    <Artwork
      key={item.id}
      kind={art === backdrop ? "hero" : "portrait"}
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
  );
  return (
    <>
      {!featured && <Backdrop data-backdrop>{image}</Backdrop>}
      <Panel data-feature $art={art} $featured={featured}>
        {featured && image}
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
    </>
  );
}
