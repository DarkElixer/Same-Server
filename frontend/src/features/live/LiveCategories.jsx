import { useQuery } from "@tanstack/react-query";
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
  const categories = (data ?? []).filter(({ title }) => title !== "All");

  return (
    <>
      <PageHeader>
        <Heading $type="display">Live TV</Heading>
        <HeaderDescription>Choose a category to find a channel.</HeaderDescription>
      </PageHeader>
      {isLoading ? <GridSkeleton /> :
        isError ? <CatalogState title="Couldn’t load Live TV categories" retry={refetch} /> :
        categories.length ? <CategoryList items={categories} live /> :
        <CatalogState title="No categories available" />}
    </>
  );
}

export default LiveCategories;
