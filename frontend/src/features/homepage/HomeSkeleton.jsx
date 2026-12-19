import { BannerSkeleton, Shape } from "../../ui/PageSkeletons";
import VodRowSkeleton from "./VodRowSkeleton";

export function HeroSkeleton() {
  return <BannerSkeleton home />;
}

export default function HomeSkeleton() {
  return (
    <>
      <HeroSkeleton />
      <Shape data-collections $height="4.4rem" $width="30rem" style={{ marginLeft: "var(--page-px)" }} />
      <VodRowSkeleton ranked />
      <VodRowSkeleton />
    </>
  );
}
