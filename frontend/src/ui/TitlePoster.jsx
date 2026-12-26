import Artwork from "./Artwork";
import { useInView } from "react-intersection-observer";
import styled from "styled-components";
import { PiStarFill } from "react-icons/pi";
import Image from "./Image";
import { useTmdb } from "../features/vod/useTmdb";

const Frame = styled.span`
  position: absolute;
  inset: 0;
  > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  > small {
    position: absolute;
    left: 0.8rem;
    top: 0.8rem;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    background: var(--scrim);
    color: white;
    border-radius: 99rem;
    padding: 0.5rem 0.9rem;
    font:
      700 1.2rem/1.2 "Urbanist",
      sans-serif;
    svg {
      color: var(--gold);
    }
  }
`;

export default function TitlePoster({ item, wide = false, mini = false, preview = false }) {
  const { ref, inView } = useInView({ rootMargin: "240px 180px", triggerOnce: true, fallbackInView: true });
  const data = useTmdb(item, false, inView);
  const landscape = wide && data?.backdrop;
  const src = landscape || data?.poster;
  return (
    <Frame ref={ref}>
      {inView && (
        <Artwork key={item.id} kind={landscape ? "wide" : preview ? "mini" : "poster"} src={src} loading="lazy">
          <Image src={item.poster} variant={item.type === "live" ? "small" : undefined} />
        </Artwork>
      )}
      {!mini && data?.rating && (
        <small aria-label={`TMDB rating ${data.rating} out of 10`}>
          <PiStarFill />
          {data.rating}
        </small>
      )}
    </Frame>
  );
}
