import { artworkSources } from "../../ui/artworkSources";
import { DetailsSkeleton } from "../../ui/PageSkeletons";
import { Tabs } from "@base-ui/react/tabs";
import VodRow from "../homepage/VodRow";
import styled from "styled-components";
import { useTitleDetails } from "./useTmdb";
import { useTitleQuery } from "./useTitle";
import { useParams, useSearchParams } from "react-router-dom";
import { PiArrowLeft } from "react-icons/pi";
import { getProgress } from "../../util/continueWatching";
import { replaceSpecialChars } from "../../util/helper";
import Feature from "../../ui/Feature";
import PageHeader from "../../ui/PageHeader";
import { HeaderDescription, BackLink } from "../../ui/catalogStyles";

const TabList = styled(Tabs.List)`
  position: relative;
  display: flex;
  gap: clamp(1.6rem, 4vw, 4rem);
  max-width: var(--page-max);
  margin: auto;
  padding: 0 var(--page-px);
  border-bottom: 1px solid #ffffff18;
  button {
    font:
      600 clamp(1.4rem, 1.4vw, 1.7rem) "Inter",
      sans-serif;
    min-height: 5rem;
    background: none;
    color: #bfaec5;
    cursor: pointer;
    border: 0;
    transition: color 180ms ease;
  }
  button[aria-selected="true"] {
    color: white;
  }
  [data-indicator] {
    position: absolute;
    bottom: -1px;
    left: 0;
    height: 2px;
    background: #f2a4d1;
    width: var(--active-tab-width);
    transform: translateX(var(--active-tab-left));
    @media (prefers-reduced-motion: no-preference) {
      transition: transform 240ms ease-out, width 240ms ease-out;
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
    border-radius: 1.4rem;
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
    color: #ffc6e6;
  }
`;
export function Summary({ item: original, children }) {
  const item = useTitleDetails(original);
  return (
    <Tabs.Root defaultValue={children ? "episodes" : "details"}>
      <TabList aria-label="Title information">
        {children && <Tabs.Tab value="episodes">Episodes</Tabs.Tab>}
        <Tabs.Tab value="details">Details</Tabs.Tab>
        <Tabs.Tab value="new">More like this</Tabs.Tab>
        <Tabs.Indicator data-indicator />
      </TabList>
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
              <BackLink to="/vod/categories">
                <PiArrowLeft /> Browse
              </BackLink>
            </Credits>
          </DetailLayout>
        </PageHeader>
      </Tabs.Panel>
      <Tabs.Panel value="new">
        <VodRow title={item.type === "series" ? "More series" : "More movies"} related={item} mode={item.type} categoryId="*" excludeId={item.id.slice(4)} />
      </Tabs.Panel>
    </Tabs.Root>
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
