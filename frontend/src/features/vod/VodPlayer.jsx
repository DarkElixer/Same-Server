import { useTitle } from "./useTitle";
import { getMovieLiveLink } from "../../services/apiVod";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "react-router-dom";
import { getOrignalNmae } from "../../util/helper";
import {
  getProgress,
  removeProgress,
  saveProgress,
} from "../../util/continueWatching";
import PlaybackUnavailable from "../../ui/PlaybackUnavailable";
import PlayerSkeleton from "../../ui/PlayerSkeleton";
import HlsPlayer from "../player/HlsPlayer";
import { playbackQueryOptions } from "../player/playbackQuery";

function VodPlayer() {
  const { movieName } = useParams();
  const location = useLocation();
  const movieId = movieName.split("-").pop();
  const metadata = useTitle(movieId, getOrignalNmae(movieName));
  const { data: movieLink, isLoading, refetch } = useQuery({
    queryKey: ["movieLink", movieId],
    queryFn: () => getMovieLiveLink(movieId),
    ...playbackQueryOptions,
  });

  if (isLoading) return <PlayerSkeleton />;
  if (!movieLink) return <PlaybackUnavailable title="Couldn’t open this movie" retry={refetch} backTo="/vod/categories" backLabel="Browse movies & series" />;

  const resumeKey = location.pathname;
  const saved = getProgress(resumeKey);
  const title = metadata?.title || saved?.title || getOrignalNmae(movieName);

  return (
    <HlsPlayer
      streamKey={resumeKey}
      src={`/vod/proxy/master.m3u8?url=${encodeURIComponent(movieLink)}`}
      onRetry={async () => {
        const result = await refetch();
        return !result.isError && result.data !== movieLink;
      }}
      backTo={metadata?.url || "/vod/categories"}
      title={title}
      autoPlay
      initialTime={saved?.position}
      onTimeUpdate={(position, duration) =>
        saveProgress({
          url: resumeKey,
          position,
          duration,
          title,
          type: "movie",
          poster: metadata?.poster || saved?.poster,
        })
      }
      onComplete={() => removeProgress(resumeKey)}
    />
  );
}

export default VodPlayer;
