import styled from "styled-components";
import { spotlightFrame } from "../styles/mixins";
import PageHeader from "./PageHeader";
import { MediaList } from "./MediaRow";
import { SkeletonBlock } from "./skeletonStyles";
import VodRowSkeleton from "../features/homepage/VodRowSkeleton";

export const Shape = styled(SkeletonBlock)`
  width: min(100%, ${({ $width }) => $width || "100%"});
  height: ${({ $height }) => $height || "1.6rem"};
  border-radius: 1.4rem;
`;

export function FilterSkeleton({ count, types }) {
  return (
    <>
      {count && <Shape $width="12rem" $height="2.175rem" />}
      {types && <Shape $width="30rem" $height="4.4rem" />}
      <Shape $width="52rem" $height="4.4rem" />
    </>
  );
}

const Banner = styled.div`
  display: grid;
  align-content: end;
  gap: 1.6rem;
  padding: 8rem max(var(--page-px), calc((100% - var(--page-max)) / 2 + var(--page-px))) 5rem;
  background: ${({ theme }) => theme.colors.surface};
  margin-top: calc(-1 * (var(--app-header-height) + env(safe-area-inset-top, 0px)));
  height: ${({ $home }) => ($home ? "clamp(48rem,65svh,74rem)" : "clamp(42rem,56svh,66rem)")};
  @media (max-width: 768px) {
    height: ${({ $home }) => ($home ? "clamp(39rem,56svh,52rem)" : "clamp(34rem,49svh,48rem)")};
    padding-bottom: ${({ $home }) => ($home ? "5rem" : "2rem")};
  }
  ${({ $home }) => $home && spotlightFrame}
  ${({ $home }) => $home && "padding: clamp(2rem, 3.4vw, 4.4rem);"}
  html[data-tv] & {
    height: 55vh;
    padding-bottom: 2rem;
  }
`;

export function BannerSkeleton({ home }) {
  return (
    <Banner $home={home} data-loading-feature role="status" aria-label="Loading title">
      <Shape $width="38rem" $height="4.6rem" />
      <Shape $width="24rem" />
      <Shape $width="48rem" $height="3.8rem" />
      <Shape $width="25rem" $height="4.4rem" />
    </Banner>
  );
}

const ListItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1.4rem;
  > :first-child {
    flex: 0 0 40%;
    aspect-ratio: 16 / 10;
    border-radius: 1.6rem;
  }
  > :last-child {
    flex: 1;
    display: grid;
    gap: 1rem;
  }
`;

export function ListSkeleton({ layout, label = "Loading episodes" }) {
  const Layout = layout || MediaList;
  return (
    <Layout role="status" aria-label={label}>
      {Array.from({ length: 6 }, (_, i) => (
        <ListItem key={i} aria-hidden="true">
          <SkeletonBlock />
          <div>
            <Shape $width="55%" $height="1.2rem" />
            <Shape $width="85%" />
            <Shape $width="70%" $height="1.2rem" />
          </div>
        </ListItem>
      ))}
    </Layout>
  );
}

export function DetailsSkeleton({ series }) {
  return (
    <>
      <BannerSkeleton />
      <PageHeader>
        <Shape $width="26rem" $height="3rem" />
        {series ? <FilterSkeleton /> : <Shape $width="76rem" $height="14rem" />}
      </PageHeader>
      {series && <ListSkeleton />}
    </>
  );
}

export function CollectionSkeleton({ browse }) {
  return (
    <>
      <PageHeader>
        <Shape $width="23rem" $height="4.4rem" />
        <FilterSkeleton />
      </PageHeader>
      {browse ? (
        <>
          <VodRowSkeleton />
          <VodRowSkeleton />
        </>
      ) : (
        <ListSkeleton label="Loading My List" />
      )}
    </>
  );
}
