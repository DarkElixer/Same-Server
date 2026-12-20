import Artwork from "../../ui/Artwork";
import { portal } from "../../constants/servicesConstants";
import { useState } from "react";
import Image from "../../ui/Image";

export default function EpisodeArtwork({ episode, poster }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const still = episode.screenshot_uri;
  const src = still && (/^https?:\/\//i.test(still) ? still : portal + still);
  return (
    <Artwork src={episode.tmdbStill} loading="lazy">
      {src && src !== failedSrc && src !== poster ? (
        <img alt="" loading="lazy" src={src} onError={() => setFailedSrc(src)} />
      ) : (
        <Image src={poster} />
      )}
    </Artwork>
  );
}
