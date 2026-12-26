import Rail from "./Rail";
import { Link } from "react-router-dom";
import { PiInfoBold, PiXBold } from "react-icons/pi";
import styled from "styled-components";
import { useState } from "react";
import { getContinueWatching, removeProgress } from "../../util/continueWatching";
import { Heading } from "../../ui/Heading";
import Image from "../../ui/Image";
import { Art } from "../../ui/catalogStyles";
import { Wrapper, RowHeader, Card, CardLink, Title, Subtitle } from "./homeRowStyles";

const Info = styled(Link)`
  position: absolute;
  left: 0.6rem;
  top: 0.6rem;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 4.4rem;
  height: 4.4rem;
  svg {
    box-sizing: border-box;
    width: 3.4rem;
    height: 3.4rem;
    padding: 0.8rem;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.overlay};
  }
`;
function details(item) {
  if (item.url.startsWith("/series/")) return item.url.split("/").slice(0, 3).join("/");
  return `/movie/${item.url.split("-").pop()}?title=${encodeURIComponent(item.title)}`;
}

const ProgressTrack = styled.div`
  height: 0.6rem;
  margin: 1rem 0.6rem 0.2rem;
  border-radius: 99rem;
  background: ${({ theme }) => theme.colors.border};
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  border-radius: inherit;
  background: ${({ theme }) => theme.colors.accent};
  width: ${({ $pct }) => $pct}%;
`;

const RemoveButton = styled(Info).attrs({ as: "button" })`
  left: auto;
  right: 0.6rem;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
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
      <RowHeader>
        <Heading as="h2" $type="title">
          Continue Watching
        </Heading>
      </RowHeader>
      <Rail title="Continue Watching">
        {visible.map((item) => (
          <Card key={item.url}>
            <CardLink viewTransition to={item.url}>
              <Art $ratio="16 / 10">
                <Image src={item.poster} altText="" />
              </Art>
              <Title>{item.title}</Title>
              <Subtitle>{minutesLeft(item)}</Subtitle>
              <ProgressTrack>
                <ProgressFill $pct={Math.min(100, (item.position / item.duration) * 100)} />
              </ProgressTrack>
            </CardLink>
            <Info aria-label={`About ${item.title}`} to={details(item)}>
              <PiInfoBold />
            </Info>
            <RemoveButton
              onClick={(e) => handleRemove(e, item.url)}
              aria-label="Remove from Continue Watching"
            >
              <PiXBold />
            </RemoveButton>
          </Card>
        ))}
      </Rail>
    </Wrapper>
  );
}

export default ContinueWatching;
