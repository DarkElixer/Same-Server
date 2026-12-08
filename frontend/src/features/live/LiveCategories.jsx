import { useQuery } from "@tanstack/react-query";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "./FilterDock";
import { getAllCategories } from "../../services/apiIptv";
import { Heading } from "../../ui/Heading";
import GridSkeleton from "../../ui/GridSkeleton";
import CategoryList from "../../ui/CategoryList";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { HeaderDescription } from "../../ui/catalogStyles";

function LiveCategories() {
  const { isLoading, isError, data, refetch } = useQuery({
    queryKey: ["liveCategories"],
    queryFn: () => getAllCategories("live"),
    staleTime: Infinity,
  });
  const controls = useListControls();
  const all = (data ?? []).filter(({ title }) => title !== "All");
  const categories = controls.apply(all, (c) => c.title);

  return (
    <>
      <PageHeader>
        <Heading $type="display">Live TV</Heading>
        <HeaderDescription>Choose a category to find a channel.</HeaderDescription>
        {all.length > 0 && <FilterDock {...controls.dockProps} searchPlaceholder="Search categories" />}
      </PageHeader>
      {isLoading ? <GridSkeleton /> :
        isError ? <CatalogState title="Couldn’t load Live TV categories" retry={refetch} /> :
        categories.length ? <CategoryList items={categories} live /> :
        <CatalogState title={all.length ? "No categories match your search" : "No categories available"} />}
    </>
  );
}

export default LiveCategories;
