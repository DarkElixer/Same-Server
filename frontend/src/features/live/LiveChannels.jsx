import { FilterSkeleton } from "../../ui/PageSkeletons";
import ChannelLayout from "./ChannelLayout";
import { useListControls } from "../../hooks/useListControls";
import { Link, useParams } from "react-router-dom";
import { PiArrowLeft, PiPlayFill } from "react-icons/pi";
import styled from "styled-components";
import { useInfiniteScrolling } from "../../hooks/useInfiniteScrolling";
import { useDebounce } from "../../hooks/useDebounce";
import { getLiveCmdURL, getOrignalNmae, replaceSpecialChars } from "../../util/helper";
import { getAllCategoriesChannel } from "../../services/apiIptv";
import { Heading } from "../../ui/Heading";
import { GridBox } from "../../ui/GridBox";
import { Footer } from "../../ui/Footer";
import GridSkeleton from "../../ui/GridSkeleton";
import CatalogState from "../../ui/CatalogState";
import { portal } from "../../constants/servicesConstants";
import Image from "../../ui/Image";
import FavoriteButton from "../../ui/FavoriteButton";
import PageHeader from "../../ui/PageHeader";
import { BackLink, HeaderDescription, MoreButton } from "../../ui/catalogStyles";
import FilterDock from "./FilterDock";

const Tile = styled.article`
  position: relative;
  border-radius: 1.2rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }
`;

const ChannelLink = styled(Link)`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 1.2rem;
  min-height: 8.4rem;
  padding: 1rem 5.7rem 1rem 1.2rem;
  border-radius: inherit;
  font-size: 1.45rem;
  line-height: 1.35;
  font-weight: 700;

  > span:nth-child(2) {
    overflow-wrap: anywhere;
  }

  small {
    display: block;
    margin-top: 0.4rem;
    font-size: 1.1rem;
    color: ${({ theme }) => theme.colors.live};
  }
  > svg {
    color: ${({ theme }) => theme.colors.accentSoft};
  }
`;

const Mark = styled.span`
  position: relative;
  width: 4.6rem;
  height: 4.6rem;
  border-radius: 0.9rem;
`;

const Save = styled.div`
  position: absolute;
  inset: 50% 0.6rem auto auto;
  width: 4.4rem;
  height: 4.4rem;
  transform: translateY(-50%);

  button {
    inset: 0;
  }
`;

function renderChannel(channel, category) {
  const url = `/live/play/${replaceSpecialChars(channel.name)}-${getLiveCmdURL(channel.cmd)}`;
  const poster = channel.logo ? `${portal}/stalker_portal/misc/logos/320/${channel.logo}` : undefined;

  return (
    <Tile key={channel.id}>
      <ChannelLink viewTransition to={url} state={{ category }}>
        <Mark>
          <Image variant="small" src={poster} />
        </Mark>
        <span>
          {channel.name}
          <small>● Live</small>
        </span>
        <PiPlayFill aria-hidden="true" />
      </ChannelLink>
      <Save>
        <FavoriteButton
          item={{ id: `live-${channel.id}`, type: "live", title: channel.name, poster, url, category }}
        />
      </Save>
    </Tile>
  );
}

function LiveChannels() {
  const { categoryId } = useParams();
  return (
    <ChannelLayout>
      <LiveChannelCatalog key={categoryId} categoryId={categoryId} />
    </ChannelLayout>
  );
}

export function LiveChannelCatalog({ categoryId, embedded = false }) {
  const categoryIdFromURL = categoryId.split("-").pop();
  const categoryName = getOrignalNmae(categoryId);
  const { query, sortAsc, dockProps } = useListControls();
  const debouncedQuery = useDebounce(query);
  const isFiltering = Boolean(query) || sortAsc;
  const { ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isFetchNextPageError } =
    useInfiniteScrolling("live", categoryIdFromURL, getAllCategoriesChannel, {
      autoLoad: !isFiltering,
      loadAll: sortAsc || Boolean(query && debouncedQuery),
    });

  const allChannels = data?.pages.flatMap((group) => group.data) ?? [];
  const totalCount = data?.pages[0]?.total_items ?? allChannels.length;
  const visibleChannels = allChannels.filter((channel) => channel.name.toLowerCase().includes(query));
  if (sortAsc) visibleChannels.sort((first, second) => first.name.localeCompare(second.name));
  const isScanning = isFiltering && hasNextPage && !isFetchNextPageError;

  return (
    <>
      <PageHeader>
        {!embedded && (
          <BackLink to="/live/categories">
            <PiArrowLeft aria-hidden="true" /> Live TV
          </BackLink>
        )}
        <Heading as={embedded ? "h2" : "h1"} $type={embedded ? "heading" : "display"}>
          {categoryName}
        </Heading>
        {data && (
          <HeaderDescription>
            {totalCount} {Number(totalCount) === 1 ? "channel" : "channels"}
          </HeaderDescription>
        )}
        {status === "pending" && <FilterSkeleton count />}
        {allChannels.length > 0 && (
          <>
            <FilterDock {...dockProps} />
            {isFiltering && (
              <HeaderDescription role="status">
                {isScanning
                  ? `${query ? "Searching" : "Sorting"} all channels… ${visibleChannels.length} shown so far`
                  : `${visibleChannels.length} ${visibleChannels.length === 1 ? "channel shown" : "channels shown"}`}
              </HeaderDescription>
            )}
          </>
        )}
      </PageHeader>
      {status === "pending" && <GridSkeleton compact />}
      {status === "error" && !data && <CatalogState title="Couldn’t load channels" retry={refetch} />}
      {data && visibleChannels.length === 0 && !hasNextPage && (
        <CatalogState title={query ? "No matching channels" : "No channels available"} />
      )}
      {data && (visibleChannels.length > 0 || (hasNextPage && !isFiltering)) && (
        <GridBox $compact>
          {visibleChannels.map((channel) => renderChannel(channel, categoryId))}
          {hasNextPage && !isFiltering && (
            <Footer ref={ref}>
              <MoreButton
                type="button"
                onClick={() => fetchNextPage({ cancelRefetch: false })}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage
                  ? "Loading channels…"
                  : isFetchNextPageError
                    ? "Retry loading channels"
                    : "Load more channels"}
              </MoreButton>
            </Footer>
          )}
        </GridBox>
      )}
      {isFiltering && isFetchNextPageError && (
        <CatalogState
          title="Couldn’t finish loading the category"
          description="Results so far may be incomplete."
          retry={() => fetchNextPage({ cancelRefetch: false })}
        />
      )}
    </>
  );
}

export default LiveChannels;
