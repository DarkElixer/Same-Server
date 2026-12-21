import { lazy, Suspense, useState } from "react";
import { useMobileSheet } from "../../ui/useMobileSheet";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import { PiCaretDown } from "react-icons/pi";
import { getAllCategories } from "../../services/apiIptv";
import { vodRowQuery } from "./vodRowQuery";
import { replaceSpecialChars } from "../../util/helper";
import CatalogState from "../../ui/CatalogState";
import ContinueWatching from "./ContinueWatching";
import MyListPreview from "./MyListPreview";
import TrendingHindi from "./TrendingHindi";
import VodRow from "./VodRow";
import { HeroSkeleton } from "./HomeSkeleton";
import VodRowSkeleton from "./VodRowSkeleton";
import Spotlight from "./Spotlight";

const Modes = styled.nav`
  display: flex;
  align-items: center;
  gap: clamp(0.6rem, 1.6vw, 2.4rem);
  width: 100%;
  max-width: var(--page-max);
  padding: 0 var(--page-px);
  margin: 0 auto;
  button,
  a {
    color: #cabbd0;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.55rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 4.4rem;
    padding: 0 1.6rem;
    border-radius: 2.5rem;
  }
  button[aria-pressed="true"] {
    background: #542e46;
    color: #ffe5f4;
    box-shadow: inset 0 0 0 1px #ffacd436;
  }
  button:hover,
  a:hover {
    color: white;
  }
  a {
    margin-left: auto;
  }
  @media (max-width: 600px) {
    justify-content: space-between;
    button,
    a {
      font-size: 1.35rem;
      padding: 0 0.9rem;
    }
    a {
      margin: 0;
    }
  }
`;
const CollectionPicker = lazy(() => import("../../ui/CollectionPicker"));

const filters = { all: "For you", movie: "Movies", series: "Series" };
export default function Home() {
  const mobile = useMobileSheet();
  const [pickerOpen, setPickerOpen] = useState(null);
  const genreButton = (
    <button type="button" aria-label="Browse languages and genres" aria-haspopup="dialog">
      Genres <PiCaretDown />
    </button>
  );
  const initialButton = <button {...genreButton.props} onClick={() => setPickerOpen(true)} />;
  const [params, setParams] = useSearchParams();
  const mode = Object.hasOwn(filters, params.get("feed")) ? params.get("feed") : "all";
  const genres = useQuery({ queryKey: ["vodCategories"], queryFn: () => getAllCategories("vod") });
  const hindi = (genres.data ?? []).filter(
    (g) => /hindi/i.test(g.title) && !/upcoming|cam|rhymes|religious|music/i.test(g.title),
  );
  const categories = (genres.data ?? []).filter(({ title }) => !/^(all$|upcoming)|latest cam/i.test(title));
  const rows = categories
    .filter(
      (g) =>
        mode === "all" ||
        (mode === "movie" ? /movies?|films?|cinema/i : /series|serials|shows/i).test(g.title),
    )
    .slice(0, 5);
  const source = mode === "all" ? "*" : (rows[0]?.id ?? (genres.isLoading ? null : "*"));
  const featured = useQuery({ ...vodRowQuery(source), enabled: !!source });
  // Reuse the movie row already fetched below so short clips don't fill every hero slot.
  const movieSource = categories.find((g) => /movies?|films?|cinema/i.test(g.title))?.id;
  const movies = useQuery({ ...vodRowQuery(movieSource), enabled: mode === "all" && !!movieSource });
  const recent = (featured.data?.data ?? []).filter(
    (record) => mode === "all" || (mode === "movie") === (String(record.is_series) === "0"),
  );
  const highlights =
    mode === "all" && movieSource
      ? (movies.data?.data ?? []).filter((item) => item.screenshot_uri).slice(0, 2)
      : [];
  const records = [
    ...highlights,
    ...recent.filter((item) => !highlights.some((movie) => movie.id === item.id)),
  ].filter((item, i, all) => all.findIndex((other) => other.id === item.id) === i);
  const featuredIds = records
    .filter((item) => item.screenshot_uri)
    .slice(0, 5)
    .map((item) => item.id);
  if (!featuredIds.length && records.length) featuredIds.push(records[0].id);
  return (
    <>
      {!records.length &&
      (featured.isLoading ||
        (mode === "all" && (genres.isLoading || movies.isLoading)) ||
        (genres.isLoading && !source)) ? (
        <HeroSkeleton />
      ) : records.length ? (
        <Spotlight records={records} />
      ) : (
        <CatalogState
          title={featured.isError ? "Couldn’t load newly added titles" : "No featured titles available"}
          retry={source ? featured.refetch : genres.refetch}
        />
      )}
      <Modes data-collections aria-label="Home collections">
        {Object.entries(filters).map(([key, name]) => (
          <button
            key={key}
            aria-pressed={key === mode}
            onClick={() => setParams(key === "all" ? {} : { feed: key }, { replace: true })}
          >
            {name}
          </button>
        ))}
        {!mobile ? (
          <Link to="/vod/categories" aria-label="Browse languages and genres">
            Genres <PiCaretDown />
          </Link>
        ) : pickerOpen === null ? initialButton : (
          <Suspense fallback={initialButton}>
            <CollectionPicker
              items={(genres.data ?? []).filter((item) => item.title !== "All")}
              trigger={genreButton}
              open={pickerOpen}
              onOpenChange={setPickerOpen}
            />
          </Suspense>
        )}
      </Modes>
      {mode !== "all" && !genres.isLoading && !rows.length && (
        <VodRow omit={featuredIds} title={filters[mode]} categoryId="*" mode={mode} />
      )}
      <ContinueWatching mode={mode} />
      {mode === "all" && (
        <>
          {genres.isLoading ? (
            <VodRowSkeleton ranked />
          ) : (
            <TrendingHindi categories={hindi} omit={featuredIds} />
          )}
          <MyListPreview />
          {(!featured.isError || featured.data) && (
            <VodRow title="Newly Added" categoryId="*" omit={featuredIds} />
          )}
        </>
      )}
      {genres.isError && !genres.data && <CatalogState title="Couldn’t load genres" retry={genres.refetch} />}
      {genres.isLoading && mode !== "all" && <VodRowSkeleton />}
      {rows.map((genre) => (
        <VodRow
          key={genre.id}
          title={genre.title}
          categoryId={genre.id}
          mode={mode}
          omit={featuredIds}
          viewAllLink={`/vod/categories/${replaceSpecialChars(genre.title)}-${genre.id}`}
        />
      ))}
    </>
  );
}
