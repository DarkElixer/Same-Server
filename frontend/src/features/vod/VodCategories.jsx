import { useQuery } from "@tanstack/react-query";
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
  const categories = (data ?? [])
    .filter(({ title }) => title !== "All")
    .sort((first, second) => first.title.localeCompare(second.title));

  return (
    <>
      <PageHeader>
        <Heading $type="display">Movies &amp; Series</Heading>
        <HeaderDescription>Browse the catalog by genre.</HeaderDescription>
      </PageHeader>
      {isLoading ? <GridSkeleton /> :
        isError ? <CatalogState title="Couldn’t load genres" retry={refetch} /> :
        categories.length ? <CategoryList items={categories} /> :
        <CatalogState title="No genres available" />}
    </>
  );
}

export default VodCategories;
