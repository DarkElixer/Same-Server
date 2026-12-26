import styled from "styled-components";
import { GridBox } from "./GridBox";
import { SkeletonBlock } from "./skeletonStyles";

const SkeletonTile = styled(SkeletonBlock)`
  border-radius: 2.2rem;
  aspect-ratio: 2 / 3.6;
`;

function GridSkeleton({ count = 14, compact = false }) {
  return (
    <GridBox $compact={compact} role="status" aria-label="Loading catalog">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonTile style={compact ? { height: "8.4rem", aspectRatio: "auto" } : undefined} aria-hidden="true" key={i} />
      ))}
    </GridBox>
  );
}

export default GridSkeleton;
