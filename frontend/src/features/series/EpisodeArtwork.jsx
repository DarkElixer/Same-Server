import { useInView } from "react-intersection-observer";
import Artwork from "../../ui/Artwork";
import { portal } from "../../constants/servicesConstants";
import { useState } from "react";
import Image from "../../ui/Image";

export default function EpisodeArtwork({ episode, poster }) {
  const { ref, inView } = useInView({ rootMargin: "300px", triggerOnce: true, fallbackInView: true });
  const [failedSrc, setFailedSrc] = useState(null);
  const still = episode.screenshot_uri;
  const src = still && (/^https?:\/\//i.test(still) ? still : portal + still);
  return (
    <span ref={ref} style={{ position: "absolute", inset: 0 }}>
      {inView && (
        <Artwork kind="still" src={episode.tmdbStill} loading="lazy">
          {src && src !== failedSrc && src !== poster ? (
            <img alt="" decoding="async" loading="lazy" src={src} onError={() => setFailedSrc(src)} />
          ) : (
            <Image src={poster} />
          )}
        </Artwork>
      )}
    </span>
  );
}
