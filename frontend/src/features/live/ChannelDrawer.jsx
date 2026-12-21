import { scrollToPlaying } from "../player/scrollToPlaying";
import { useLayoutEffect, useRef, useState } from "react";
import { PiMagnifyingGlass, PiPlayFill } from "react-icons/pi";
import styled from "styled-components";
import { glassHi } from "../../styles/mixins";

const Drawer = styled.aside`
  ${glassHi}
  position: absolute;
  background: #211727f5;
  top: 9.6rem;
  bottom: 15rem;
  right: 2.6rem;
  width: 34.6rem;
  border-radius: ${({ theme }) => theme.radii.xl};
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 6;

  [data-mobile-sheet] && {
    position: static;
    width: 100%;
    max-height: none;
    flex: 0 1 auto;
    min-height: 0;
    border-radius: 0;
    background: transparent;
    input { font-size: 1.6rem; min-width: 0; }
  }
  [aria-current] { scroll-margin-block: 1rem; }
  @media (max-height: 480px) {
    && { top: 0; right: 0; bottom: 0; left: auto; max-height: 100%; width: min(38rem, 85%); }
  }
  @media (max-width: 900px) {
    top: auto;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    max-height: 50vh;
    border-radius: ${({ theme }) => theme.radii.xl} ${({ theme }) => theme.radii.xl} 0 0;
  }
`;

const Head = styled.div`
  [data-mobile-sheet] & {
    flex: none;
    padding: 0.4rem 1.2rem 0.8rem;
  }
  padding: 1.6rem 1.8rem;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const HeadRow = styled.div`
  [data-mobile-sheet] & { display: none; }
  display: flex;
  align-items: center;
  gap: 0.8rem;

  span:first-child {
    font: 700 1.35rem/1 "Inter", sans-serif;
  }
`;

const HintLabel = styled.span`
  margin-left: auto;
  font: 600 1rem/1 "Inter", sans-serif;
  letter-spacing: 0.18em;
  color: ${({ theme }) => theme.colors.faint};
`;

const JumpField = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  height: 4.4rem;
  padding: 0 1.2rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.muted};
  font-size: 1.25rem;

  input {
    flex: 1;
    background: none;
    border: none;
    outline: none;
    color: ${({ theme }) => theme.colors.text};
    font-size: 1.25rem;
    font-family: inherit;

    &::placeholder {
      color: ${({ theme }) => theme.colors.muted};
    }
  }
`;

const List = styled.div`
  position: relative;
  min-height: 0;
  overscroll-behavior: contain;
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const Row = styled.button`
  flex: none;
  display: flex;
  align-items: center;
  gap: 1.1rem;
  padding: 1rem;
  border-radius: 1.3rem;
  border: 1px solid transparent;
  background: transparent;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.07);
  }

  ${({ $active }) =>
    $active &&
    `
    background: rgba(242, 164, 209, 0.12);
    border-color: #f2a4d1;
    &:hover { background: rgba(242, 164, 209, 0.12); }
  `}
`;

const Mark = styled.span`
  width: 3.8rem;
  height: 3.8rem;
  flex-shrink: 0;
  border-radius: 1.1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font: 700 1.15rem/1 "Inter", sans-serif;
  background: ${({ $active }) =>
    $active ? "rgba(255,255,255,.16)" : "rgba(255,255,255,.08)"};
  border: 1px solid ${({ $active, theme }) => ($active ? "transparent" : theme.colors.border)};
  color: ${({ theme }) => theme.colors.text};
`;

const Info = styled.div`
  min-width: 0;
  flex: 1;

  div:first-child {
    font: 600 1.25rem/1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  div:last-child {
    font: 400 1.1rem/1.25;
    color: ${({ theme, $active }) => ($active ? "#faf6fc" : theme.colors.muted)};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

/**
 * Channel switcher over the live player. Keyboard ArrowUp/Down stay bound to
 * volume in HlsPlayer, so switching is by click; the hint below is updated to match.
 */
function ChannelDrawer({ channels = [], activeChannelId, onSelect, loadMore, loading, failed }) {
  const [query, setQuery] = useState("");

  const filtered = query.trim()
    ? channels.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
    : channels;

  const list = useRef(null);
  const activeIndex = filtered.findIndex(channel => channel.id === activeChannelId);
  useLayoutEffect(() => {
    const area = list.current;
    const active = area.querySelector("[aria-current]");
    if (active) scrollToPlaying(area, active);
    else area.scrollTop = 0;
  }, [activeChannelId, activeIndex]);

  return (
    <Drawer data-channel-drawer aria-label="Channel switcher">
      <Head>
        <HeadRow>
          <span>Channels</span>
          <HintLabel>LIVE TV</HintLabel>
        </HeadRow>
        <JumpField>
          <PiMagnifyingGlass />
          <input
            aria-label="Find channel" placeholder="Find channel"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </JumpField>
      </Head>
      <List ref={list}>
        {!filtered.length && <p>No matches in loaded channels</p>}
        {filtered.map((channel) => {
          const active = channel.id === activeChannelId;
          return (
            <Row key={channel.id} aria-current={active ? "true" : undefined} $active={active} onClick={() => onSelect?.(channel)}>
              <Mark $active={active}>{channel.mark}</Mark>
              <Info $active={active}>
                <div>{channel.name}</div>
                <div>{active ? "Now playing" : channel.now}</div>
              </Info>
              {active && <PiPlayFill />}
            </Row>
          );
        })}
        {loadMore && <Row type="button" disabled={loading} onClick={loadMore}>
          {loading ? "Loading…" : failed ? "Retry loading channels" : "Load more channels"}
        </Row>}
      </List>
    </Drawer>
  );
}

export default ChannelDrawer;
