import { getLiveChannelLink } from "../../services/apiLive";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getOrignalNmae } from "../../util/helper";
import PlaybackUnavailable from "../../ui/PlaybackUnavailable";
import PlayerSkeleton from "../../ui/PlayerSkeleton";
import HlsPlayer from "../player/HlsPlayer";
import { playbackQueryOptions } from "../player/playbackQuery";

function LivePlayer() {
  const { channelname } = useParams();
  const channelId = channelname.split("-").pop();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["channelLink", channelname],
    queryFn: () => getLiveChannelLink(`ffrt http://localhost/ch/${channelId}`),
    ...playbackQueryOptions,
  });
  if (isLoading) return <PlayerSkeleton />;
  const channelLink = data?.data;
  if (!channelLink) return <PlaybackUnavailable title="Couldn’t open this channel" retry={refetch} backTo="/live/categories" backLabel="Browse Live TV" />;
  return (
    <HlsPlayer
      src={`/live/proxy/master.m3u8?url=${encodeURIComponent(channelLink)}`}
      live
      onRetry={refetch}
      backTo="/live/categories"
      title={getOrignalNmae(channelname)}
      autoPlay
    />
  );
}

export default LivePlayer;
