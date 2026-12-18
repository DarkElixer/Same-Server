import styled from "styled-components";
import { GridBox } from "./GridBox";
import { SkeletonBlock } from "./skeletonStyles";

const SkeletonTile = styled(SkeletonBlock)`
  border-radius: ${({ theme }) => theme.radii.md};
`;

function GridSkeleton({ count = 14, compact = false }) {
  return (
    <GridBox $compact={compact} role="status" aria-label="Loading catalog">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonTile style={compact ? {height:"8.4rem"} : undefined} aria-hidden="true" key={i} />
      ))}
    </GridBox>
  );
}

export default GridSkeleton;
