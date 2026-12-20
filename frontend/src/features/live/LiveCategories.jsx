import { FilterSkeleton, Shape } from "../../ui/PageSkeletons";
import { getHistory } from "../../util/history";
import { useFavorites } from "../../util/favorites";
import MediaRow, { MediaList } from "../../ui/MediaRow";
import { useQuery } from "@tanstack/react-query";
import { replaceSpecialChars } from "../../util/helper";
import ChannelLayout from "./ChannelLayout";
import { LiveChannelCatalog } from "./LiveChannels";
import { getAllCategories } from "../../services/apiIptv";
import { Heading } from "../../ui/Heading";
import GridSkeleton from "../../ui/GridSkeleton";
import CollectionPicker from "../../ui/CollectionPicker";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";

function LiveCategories() {
  const { isLoading, isError, data, refetch } = useQuery({
    queryKey: ["liveCategories"],
    queryFn: () => getAllCategories("live"),
    staleTime: 5 * 60 * 1000,
  });
  const favorites = useFavorites().filter((item) => item.type === "live");
  const recent = getHistory()
    .filter((item) => item.type === "live")
    .slice(0, 4);

  const all = (data ?? []).filter(({ title }) => title !== "All");
  const first = all[0] && `${replaceSpecialChars(all[0].title)}-${all[0].id}`;

  return (
    <>
      <PageHeader>
        <div className="top">
          <Heading $type="display">Live TV</Heading>
          <CollectionPicker live items={all} />
        </div>
      </PageHeader>
      {[
        ["Favorite channels", favorites],
        ["Recently watched", recent],
      ].map(
        ([title, items]) =>
          items.length > 0 && (
            <section key={title}>
              <PageHeader>
                <Heading as="h2" $type="heading">
                  {title}
                </Heading>
              </PageHeader>
              <MediaList>
                {items.map((item) => (
                  <MediaRow key={item.url} item={item} subtitle="Live TV" />
                ))}
              </MediaList>
            </section>
          ),
      )}
      {isLoading ? (
        <ChannelLayout>
          <PageHeader>
            <Shape $width="20rem" $height="3rem" />
            <FilterSkeleton count />
          </PageHeader>
          <GridSkeleton compact />
        </ChannelLayout>
      ) : isError && !data ? (
        <CatalogState title="Couldn’t load Live TV categories" retry={refetch} />
      ) : first ? (
        <ChannelLayout initial={first}>
          <LiveChannelCatalog categoryId={first} embedded />
        </ChannelLayout>
      ) : (
        <CatalogState title="No categories available" />
      )}
    </>
  );
}

export default LiveCategories;
