import styled from "styled-components";
import { SkeletonBlock } from "../../ui/skeletonStyles";
import { Wrapper, RowHeader, Row } from "./homeRowStyles";

const TitleSkeleton = styled(SkeletonBlock)`
  height: 2.2rem;
  width: 140px;
  border-radius: ${({ theme }) => theme.radii.sm};
`;

const CardSkeleton = styled(SkeletonBlock)`
  flex: 0 0 clamp(14.8rem, 14vw, 20rem);
  aspect-ratio: 2 / 3.6;
  border-radius: 2.2rem;
`;

function VodRowSkeleton({ count = 10, ranked = false }) {
  return (
    <Wrapper role="status" aria-label="Loading titles" style={ranked ? { marginTop: "2rem" } : undefined}>
      <RowHeader style={{ minHeight: ranked ? "3.2rem" : "4.4rem", alignItems: "center" }}>
        <TitleSkeleton />
      </RowHeader>
      <Row data-rail="" data-portrait style={{ overflowX: "hidden" }}>
        {Array.from({ length: count }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </Row>
    </Wrapper>
  );
}

export default VodRowSkeleton;
