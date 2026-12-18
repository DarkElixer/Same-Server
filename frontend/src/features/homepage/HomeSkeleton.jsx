import styled from "styled-components";
import { SkeletonBlock } from "../../ui/skeletonStyles";
import VodRowSkeleton from "./VodRowSkeleton";

export const HeroSkeleton = styled(SkeletonBlock)`
  margin-top: calc(-1 * (var(--app-header-height) + env(safe-area-inset-top, 0px)));
  height: clamp(48rem, 65svh, 74rem);
  @media (max-width: 768px) {
    height: clamp(39rem, 56svh, 52rem);
  }
`;

export function HomeSkeleton() {
  return (
    <>
      <HeroSkeleton />
      <VodRowSkeleton count={8} />
      <VodRowSkeleton count={8} />
      <VodRowSkeleton count={8} />
    </>
  );
}

export default HomeSkeleton;
