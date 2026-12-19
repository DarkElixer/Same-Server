import Rail from "./Rail";
import { Link } from "react-router-dom";
import { PiInfo, PiX } from "react-icons/pi";
import styled from "styled-components";
import { useState } from "react";
import { getContinueWatching, removeProgress } from "../../util/continueWatching";
import { Heading } from "../../ui/Heading";
import Image from "../../ui/Image";
import { Wrapper, Card, CardLink, Title, Subtitle } from "./homeRowStyles";

const Scrim = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(0deg, rgba(23, 14, 27, 1), #170e1bbb 36%, transparent 82%);
`;

const Info = styled(Link)`
  position: absolute;
  left: 0;
  top: 0;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 4.4rem;
  height: 4.4rem;
  svg {
    background: #170e1bbb;
    border-radius: 50%;
    font-size: 2.4rem;
  }
`;
function details(item) {
  if (item.url.startsWith("/series/")) return item.url.split("/").slice(0, 3).join("/");
  return `/movie/${item.url.split("-").pop()}?title=${encodeURIComponent(item.title)}`;
}

const ProgressTrack = styled.div`
  position: relative;
  z-index: 2;
  height: 3px;
  margin-top: 0.9rem;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.14);
`;

const ProgressFill = styled.div`
  height: 100%;
  border-radius: 2px;
  background: ${({ theme }) => theme.colors.gradientBar};
  width: ${({ $pct }) => $pct}%;
`;

const RemoveButton = styled.button`
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  z-index: 3;
  background: ${({ theme }) => theme.colors.overlay};
  color: ${({ theme }) => theme.colors.text};
  border: none;
  border-radius: ${({ theme }) => theme.radii.circle};
  width: 4.4rem;
  height: 4.4rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.7rem;
`;

function minutesLeft(item) {
  const remaining = Math.max(0, (item.duration - item.position) / 60);
  return remaining >= 1 ? `${Math.round(remaining)} min left` : "Almost done";
}

function ContinueWatching({ mode }) {
  const [items, setItems] = useState(getContinueWatching);

  function handleRemove(e, url) {
    e.preventDefault();
    e.stopPropagation();
    removeProgress(url);
    setItems(getContinueWatching());
  }

  const visible = items.filter((item) => mode === "all" || item.type === mode);
  if (!visible.length) return null;

  return (
    <Wrapper>
      <Heading as="h2" $type="title">
        Continue Watching
      </Heading>
      <Rail title="Continue Watching">
        {visible.map((item) => (
          <Card key={item.url}>
            <CardLink viewTransition to={item.url}>
              <Image src={item.poster} altText="" />
              <Scrim />
              <Title>{item.title}</Title>
              <Subtitle>{minutesLeft(item)}</Subtitle>
              <ProgressTrack>
                <ProgressFill $pct={Math.min(100, (item.position / item.duration) * 100)} />
              </ProgressTrack>
            </CardLink>
            <Info aria-label={`About ${item.title}`} to={details(item)}>
              <PiInfo />
            </Info>
            <RemoveButton
              onClick={(e) => handleRemove(e, item.url)}
              aria-label="Remove from Continue Watching"
            >
              <PiX />
            </RemoveButton>
          </Card>
        ))}
      </Rail>
    </Wrapper>
  );
}

export default ContinueWatching;
