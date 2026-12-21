import { useMobileSheet } from "../../ui/useMobileSheet";
import { MobileSheet } from "../../ui/MobileSheet";
import { recordHistory } from "../../util/history";
import { getLiveChannelLink } from "../../services/apiLive";
import { getAllCategoriesChannel } from "../../services/apiIptv";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { PiListBullets } from "react-icons/pi";
import styled from "styled-components";
import { getLiveCmdURL, getOrignalNmae, replaceSpecialChars } from "../../util/helper";
import { useInfiniteScrolling } from "../../hooks/useInfiniteScrolling";
import { glassHi } from "../../styles/mixins";
import PlaybackUnavailable from "../../ui/PlaybackUnavailable";
import HlsPlayer from "../player/HlsPlayer";
import { playbackQueryOptions } from "../player/playbackQuery";
import ChannelDrawer from "./ChannelDrawer";

const Stage = styled.div`
  position: relative;
`;

const ChannelsButton = styled.button`
  ${glassHi}
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 4.4rem;
  padding: 0.9rem 1.6rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  color: ${({ theme }) => theme.colors.text};
  font-size: 1.3rem;
  font-weight: 600;
  cursor: pointer;
`;

function initials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function LivePlayer() {
  const { channelname } = useParams();
  const navigate = useNavigate();
  // Set by the channel list; absent on direct links, which get no switcher.
  const category = useLocation().state?.category;
  const mobile = useMobileSheet();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const channelId = channelname.split("-").pop();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["channelLink", channelname],
    queryFn: () => getLiveChannelLink(`ffrt http://localhost/ch/${channelId}`),
    ...playbackQueryOptions,
  });
  // Same query key as the catalog, so pages the viewer already loaded come from cache.
  const {
    data: siblings,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteScrolling("live", category?.split("-").pop(), getAllCategoriesChannel, {
    enabled: Boolean(category),
    autoLoad: false,
  });
  const channelLink = data?.data;
  const backTo = category ? `/live/categories/${category}` : "/live/categories";
  if (!isLoading && !channelLink)
    return (
      <PlaybackUnavailable
        title="Couldn’t open this channel"
        retry={refetch}
        backTo={backTo}
        backLabel="Browse Live TV"
      />
    );

  const channels = (siblings?.pages.flatMap((page) => page.data) ?? []).map((channel) => ({
    id: String(channel.playbackId ?? getLiveCmdURL(channel.cmd)),
    name: channel.name,
    mark: initials(channel.name),
    now: "",
  }));

  // A restored category may only have its first page cached.
  if (category && !channels.some(channel => channel.id === channelId)) {
    const name = getOrignalNmae(channelname);
    channels.unshift({ id: channelId, name, mark: initials(name), now: "" });
  }

  const hasChannels = channels.length > 1 || hasNextPage;
  const trigger = (
    <ChannelsButton
      data-channels
      type="button"
      aria-expanded={drawerOpen}
      onClick={mobile ? undefined : () => setDrawerOpen(!drawerOpen)}
    >
      <PiListBullets aria-hidden="true" /> Channels
    </ChannelsButton>
  );
  const switcher = (
    <ChannelDrawer
      channels={channels}
      loadMore={hasNextPage ? () => fetchNextPage({ cancelRefetch: false }) : null}
      loading={isFetchingNextPage}
      failed={isFetchNextPageError}
      activeChannelId={channelId}
      onSelect={(channel) => {
        setDrawerOpen(false);
        if (channel.id === channelId) return;
        navigate(`/live/play/${replaceSpecialChars(channel.name)}-${channel.id}`, {
          replace: true,
          viewTransition: true,
          state: { category },
        });
      }}
    />
  );
  return (
    <Stage>
      <HlsPlayer
        loading={isLoading}
        streamKey={channelname}
        src={`/live/proxy/master.m3u8?url=${encodeURIComponent(channelLink)}`}
        live
        onPlay={() =>
          recordHistory({
            url: `/live/play/${channelname}`,
            title: getOrignalNmae(channelname),
            type: "live",
            category,
          })
        }
        onRetry={async () => {
          const result = await refetch();
          // A changed src already restarts the player.
          return !result.isError && result.data?.data !== channelLink;
        }}
        backTo={backTo}
        title={getOrignalNmae(channelname)}
        topBarAction={
          hasChannels &&
          (mobile ? (
            <MobileSheet label="Channels" open={drawerOpen} onOpenChange={setDrawerOpen} trigger={trigger}>
              {switcher}
            </MobileSheet>
          ) : (
            trigger
          ))
        }
        autoPlay
      >
        {!mobile && drawerOpen && hasChannels && switcher}
      </HlsPlayer>
    </Stage>
  );
}

export default LivePlayer;
