import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { getAllCategories } from "../../services/apiIptv";
import { replaceSpecialChars } from "../../util/helper";
import { Heading } from "../../ui/Heading";
import CollectionPicker from "../../ui/CollectionPicker";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { FilterBar, FilterButton, MoreButton } from "../../ui/catalogStyles";
import VodRow from "../homepage/VodRow";
import VodRowSkeleton from "../homepage/VodRowSkeleton";
import styled from "styled-components";

const Languages = styled(FilterBar)`
  flex-wrap: nowrap;
  overflow: auto;
  scrollbar-width: none;
  padding: 0.4rem;
  button {
    text-transform: capitalize;
  }
`;
const More = styled.div`
  text-align: center;
  padding: 3rem;
`;
export default function VodCategories() {
  const {
    data = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({ queryKey: ["vodCategories"], queryFn: () => getAllCategories("vod") });
  const [params, setParams] = useSearchParams();
  const all = data.filter((item) => item.title !== "All");
  const language = (item) =>
    item.title.includes("|") ? item.title.split("|")[0].trim().toLowerCase() :
      item.title.match(/\b(hindi|english|telugu|tamil|bengali|punjabi|malayalam|kannada|marathi|gujarati|urdu|korean|spanish|french)\b/i)?.[0].toLowerCase() || "other";
  const languages = [...new Set(all.map(language))];
  const selected = params.get("language");
  const count = Math.min(all.length, Math.max(4, Number(params.get("rows")) || 4));
  const categories = all.filter(
    (g) => !/upcoming|latest cam/i.test(g.title) && (!selected || language(g) === selected),
  );
  const rows = selected
    ? categories
    : languages.flatMap((name) => categories.filter((g) => language(g) === name).slice(0, 1));
  function update(name, limit) {
    const next = new URLSearchParams();
    if (name) next.set("language", name);
    if (limit) next.set("rows", limit);
    setParams(next, { replace: true, preventScrollReset: true });
  }
  return (
    <>
      <PageHeader>
        <div className="top">
          <Heading $type="display">Browse</Heading>
          <CollectionPicker items={all} />
        </div>
        <Languages role="group" aria-label="Languages">
          <FilterButton $active={!selected} aria-pressed={!selected} onClick={() => update(null)}>
            Discover
          </FilterButton>
          {languages.map((name) => (
            <FilterButton
              key={name}
              $active={selected === name}
              aria-pressed={selected === name}
              onClick={() => update(name)}
            >
              {name}
            </FilterButton>
          ))}
        </Languages>
      </PageHeader>
      {isLoading ? (
        <>
          <VodRowSkeleton />
          <VodRowSkeleton />
        </>
      ) : isError && !data.length ? (
        <CatalogState title="Couldn’t load genres" retry={refetch} />
      ) : (
        <>
          {!selected && <VodRow title="Newly added" categoryId="*" />}
          {rows.slice(0, count).map((item) => (
            <VodRow
              key={item.id}
              categoryId={item.id}
              title={item.title}
              viewAllLink={`/vod/categories/${replaceSpecialChars(item.title)}-${item.id}`}
            />
          ))}
          {rows.length > count && (
            <More>
              <MoreButton onClick={() => update(selected, count + 4)}>Show more collections</MoreButton>
            </More>
          )}
          {selected && !rows.length && (
            <CatalogState
              title="No collections available"
              to="/vod/categories"
              actionLabel="Discover titles"
            />
          )}
        </>
      )}
    </>
  );
}
