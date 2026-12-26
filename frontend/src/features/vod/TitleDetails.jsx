import { artworkSources } from "../../ui/artworkSources";
import { DetailsSkeleton } from "../../ui/PageSkeletons";
import { Tabs } from "@base-ui/react/tabs";
import VodRow from "../homepage/VodRow";
import styled from "styled-components";
import { useTitleDetails } from "./useTmdb";
import { useTitleQuery } from "./useTitle";
import { useParams, useSearchParams } from "react-router-dom";
import { getProgress } from "../../util/continueWatching";
import { replaceSpecialChars } from "../../util/helper";
import Feature from "../../ui/Feature";
import { track, trackPill } from "../../styles/mixins";
import PageHeader from "../../ui/PageHeader";
import { HeaderDescription } from "../../ui/catalogStyles";

/* The content is a sheet pulled up over the bottom of the artwork. */
const Body = styled(Tabs.Root)`
  position: relative;
  z-index: 2;
  margin-top: -2.6rem;
  /* Tall enough to reach the top and dock even when a tab is short. */
  min-height: 100svh;
  /* The TV hero is height-capped, so its buttons need the full height. */
  html[data-tv] & {
    margin-top: 0;
    border-radius: 0;
  }
  padding: 0 0 calc(3.2rem + env(safe-area-inset-bottom, 0px));
  border-radius: 2.6rem 2.6rem 0 0;
  background: ${({ theme }) => theme.colors.background};
`;
/* The tab row stays at the top once the sheet gets there, below the top bar when that returns. */
const Dock = styled.div`
  position: sticky;
  top: calc(env(safe-area-inset-top, 0px) - 1.2rem);
  z-index: 2;
  padding: 2.4rem 0 1.2rem;
  border-radius: inherit;
  background: ${({ theme }) => theme.colors.background};
  transition: top 260ms var(--ease-standard);
  [data-bar="shown"] & {
    top: calc(var(--app-header-height) + env(safe-area-inset-top, 0px) - 1.2rem);
  }
  :is([data-bar="hidden"], [data-bar="shown"]) & {
    border-radius: 0;
  }
  @media (max-width: 768px) {
    &,
    [data-bar] & {
      top: calc(env(safe-area-inset-top, 0px) - 2.2rem);
    }
    :is([data-bar="hidden"], [data-bar="shown"]) & {
      border-radius: inherit;
      /* Fills the strip behind the phone's status bar. */
      box-shadow: 0 calc(-1 * env(safe-area-inset-top, 0px)) 0 ${({ theme }) => theme.colors.background};
    }
  }
  /* The remote picks what is nearest on screen, so a docked row would catch every press up. */
  html[data-tv] & {
    position: static;
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
const TabList = styled(Tabs.List)`
  ${track}
  display: flex;
  width: fit-content;
  margin-inline: max(var(--page-px), calc((100% - var(--page-max)) / 2 + var(--page-px)));
  button {
    position: relative;
    z-index: 1;
    flex: 1 0 auto;
    min-height: 4.4rem;
    padding: 0 clamp(1.4rem, 2vw, 2.4rem);
    border: 0;
    border-radius: 99rem;
    background: none;
    color: ${({ theme }) => theme.colors.muted};
    font-size: 1.5rem;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
    transition:
      color 220ms var(--ease-out),
      scale 180ms var(--ease-out);
  }
  button:hover {
    color: ${({ theme }) => theme.colors.text};
  }
  button[aria-selected="true"] {
    color: ${({ theme }) => theme.colors.onAccent};
  }
  [data-indicator] {
    ${trackPill}
    width: var(--active-tab-width);
    transform: translateX(var(--active-tab-left));
  }
  @media (max-width: 768px) {
    transition: margin-left 220ms var(--ease-standard);
    /* Make room for the floating back button. */
    :is([data-bar="hidden"], [data-bar="shown"]) & {
      margin-left: calc(var(--page-px) + 5.2rem);
    }
    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }
  @media (max-width: 600px) {
    width: auto;
    button {
      padding: 0 0.8rem;
      font-size: 1.4rem;
    }
  }
`;
const DetailLayout = styled.div.attrs({ "data-reveal": "" })`
  display: flex;
  gap: clamp(1.6rem, 3vw, 4rem);
  align-items: flex-start;
  > img {
    width: clamp(14rem, 15vw, 21rem);
    aspect-ratio: 2/3;
    border-radius: 2rem;
    object-fit: cover;
  }
  @media (max-width: 640px) {
    display: block;
    > img {
      float: left;
      width: 9rem;
      margin: 0 1.6rem 1rem 0;
    }
  }
`;
const Credits = styled.div`
  display: grid;
  min-width: 0;
  overflow-wrap: anywhere;
  gap: 1.2rem;
  max-width: 80rem;
  @media (max-width: 640px) {
    display: block;
    > * {
      margin-bottom: 1.2rem;
    }
    > strong {
      display: block;
    }
    aside {
      clear: both;
    }
  }
  line-height: 1.55;
  strong {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text};
  }
`;
export function Summary({ item: original, children }) {
  const item = useTitleDetails(original);
  return (
    <Body data-sheet defaultValue={children ? "episodes" : "details"}>
      <Dock>
        <TabList aria-label="Title information">
          {children && <Tabs.Tab value="episodes">Episodes</Tabs.Tab>}
          <Tabs.Tab value="details">Details</Tabs.Tab>
          <Tabs.Tab value="new">More like this</Tabs.Tab>
          <Tabs.Indicator data-indicator />
        </TabList>
      </Dock>
      {children && <Tabs.Panel value="episodes">{children}</Tabs.Panel>}
      <Tabs.Panel value="details">
        <PageHeader>
          <DetailLayout>
            {item.tmdb?.poster && (
              <img
                key={item.tmdb.poster}
                decoding="async"
                {...artworkSources(item.tmdb.poster, "poster", navigator.connection)}
                loading="lazy"
                alt=""
                onError={(e) => {
                  e.currentTarget.hidden = true;
                }}
              />
            )}
            <Credits>
              <strong>{item.title}</strong>
              <HeaderDescription>{[item.type === "series" ? "Series" : "Movie", item.year, item.genre].filter(Boolean).join(" · ")}</HeaderDescription>
              {!item.description && !item.actors && !item.director && (
                <HeaderDescription>Synopsis and credits are unavailable for this title.</HeaderDescription>
              )}
              {item.description && <p>{item.description}</p>}
              {item.actors && (
                <HeaderDescription>
                  <strong>Starring</strong> · {item.actors}
                </HeaderDescription>
              )}
              {item.director && (
                <HeaderDescription>
                  <strong>{item.type === "series" && item.tmdb?.director ? "Created by" : "Director"}</strong>{" "}
                  · {item.director}
                </HeaderDescription>
              )}
              {item.tmdb?.languages && (
                <HeaderDescription>
                  <strong>Spoken languages</strong> · {item.tmdb.languages}
                </HeaderDescription>
              )}
              {item.tmdb && (
                <aside aria-label="Title credits">
                  <a href={`https://www.themoviedb.org/${item.tmdb.path}`} target="_blank" rel="noreferrer">
                    <img
                      alt="TMDB"
                      width="92"
                      src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
                    />
                    {item.tmdb.rating &&
                      ` · ${item.tmdb.rating}/10 (${item.tmdb.votes.toLocaleString()} votes)`}
                  </a>
                  <HeaderDescription>
                    This product uses the TMDB API but is not endorsed or certified by TMDB.
                  </HeaderDescription>
                </aside>
              )}
            </Credits>
          </DetailLayout>
        </PageHeader>
      </Tabs.Panel>
      <Tabs.Panel value="new">
        <VodRow title={item.type === "series" ? "More series" : "More movies"} related={item} mode={item.type} categoryId="*" excludeId={item.id.slice(4)} />
      </Tabs.Panel>
    </Body>
  );
}

export default function TitleDetails() {
  const { movieId } = useParams();
  const [params] = useSearchParams();
  const title = params.get("title") || "";
  const { data: record, isLoading } = useTitleQuery(movieId, title);
  if (isLoading) return <DetailsSkeleton />;
  const item = record || {
    id: `vod-${movieId}`,
    type: "movie",
    title: title || "Movie",
    url: location.pathname + location.search,
    play: `/movie/play/${replaceSpecialChars(title)}-${movieId}`,
  };
  return (
    <>
      <Feature item={item} play={item.play} label={getProgress(item.play) ? "Resume" : "Play now"} />
      <Summary item={item} />
    </>
  );
}
