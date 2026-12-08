import { useQuery } from "@tanstack/react-query";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { getAllCategories } from "../../services/apiIptv";
import { Heading } from "../../ui/Heading";
import GridSkeleton from "../../ui/GridSkeleton";
import CategoryList from "../../ui/CategoryList";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { HeaderDescription } from "../../ui/catalogStyles";

function VodCategories() {
  const { isLoading, isError, data, refetch } = useQuery({
    queryKey: ["vodCategories"],
    queryFn: () => getAllCategories("vod"),
    staleTime: Infinity,
  });
  const controls = useListControls();
  const all = (data ?? []).filter(({ title }) => title !== "All");
  // Genres are A–Z by default; the toggle is kept for consistency with other lists.
  const categories = controls.apply(all, (c) => c.title).sort((a, b) => a.title.localeCompare(b.title));

  return (
    <>
      <PageHeader>
        <Heading $type="display">Movies &amp; Series</Heading>
        <HeaderDescription>Browse the catalog by genre.</HeaderDescription>
        {all.length > 0 && <FilterDock {...controls.dockProps} searchPlaceholder="Search genres" />}
      </PageHeader>
      {isLoading ? <GridSkeleton /> :
        isError ? <CatalogState title="Couldn’t load genres" retry={refetch} /> :
        categories.length ? <CategoryList items={categories} /> :
        <CatalogState title={all.length ? "No genres match your search" : "No genres available"} />}
    </>
  );
}

export default VodCategories;
