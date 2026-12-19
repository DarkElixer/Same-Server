import styled from "styled-components";
import { SkeletonBlock } from "../../ui/skeletonStyles";
import { Wrapper, RowHeader, Row } from "./homeRowStyles";

const TitleSkeleton = styled(SkeletonBlock)`
  height: 2.2rem;
  width: 140px;
  border-radius: ${({ theme }) => theme.radii.sm};
`;

const CardSkeleton = styled(SkeletonBlock)`
  flex: 0 0 176px;
  height: 264px;
  border-radius: ${({ theme }) => theme.radii.md};

  @media (max-width: 600px) {
    flex-basis: 132px;
    height: 198px;
  }
  ${({ $ranked }) => $ranked && "flex-basis: clamp(14rem, 14vw, 21rem); height: auto; aspect-ratio: 2/3;"}
`;

function VodRowSkeleton({ count = 10, ranked = false }) {
  return (
    <Wrapper role="status" aria-label="Loading titles" style={ranked ? { marginTop: "2rem" } : undefined}>
      <RowHeader style={{ minHeight: ranked ? "3.2rem" : "4.4rem", alignItems: "center" }}>
        <TitleSkeleton />
      </RowHeader>
      <Row data-rail="" data-portrait style={{ overflowX: "hidden" }}>
        {Array.from({ length: count }).map((_, i) => (
          <CardSkeleton key={i} $ranked={ranked} />
        ))}
      </Row>
    </Wrapper>
  );
}

export default VodRowSkeleton;
