import { Link } from "react-router-dom";
import { PiPlayFill } from "react-icons/pi";
import styled from "styled-components";
import { tile } from "../styles/mixins";
import TitlePoster from "./TitlePoster";
import { getContinueWatching, getProgress } from "../util/continueWatching";

export const MediaList = styled.div.attrs({ "data-reveal": "" })`
  max-width: var(--page-max);
  margin: 1.6rem auto;
  padding: 0 var(--page-px);
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 46rem), 1fr));
  gap: 1.2rem;
  > footer {
    grid-column: 1/-1;
  }
`;
const Entry = styled.article`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
  ${tile}
  padding: 1rem;
  a {
    border-radius: 1.6rem;
    display: flex;
    gap: 1.4rem;
    align-items: center;
    min-width: 0;
    flex: 1;
  }
  strong {
    display: block;
    font-size: 1.6rem;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }
  small {
    display: block;
    margin-top: 0.5rem;
    font-size: 1.3rem;
    color: ${({ theme }) => theme.colors.muted};
  }
  button {
    cursor: pointer;
    background: none;
    color: inherit;
    border: 0;
    min-height: 4.4rem;
    min-width: 4.4rem;
    font-size: 2rem;
  }
`;
const Art = styled.div`
  position: relative;
  flex: 0 0 34%;
  aspect-ratio: 16/10;
  border-radius: 1.6rem;
  overflow: hidden;
  display: grid;
  place-items: center;
  > svg {
    position: relative;
    border-radius: 50%;
    padding: 0.8rem;
    width: 3.6rem;
    height: 3.6rem;
    background: var(--scrim);
  }
  progress {
    position: absolute;
    bottom: 0;
    width: 100%;
    height: 0.5rem;
  }
`;
export default function MediaRow({ item, subtitle, children }) {
  const progress =
    item.type === "series" && !item.url.includes("/play/")
      ? getContinueWatching().find((entry) => entry.url.startsWith(item.url + "/"))
      : getProgress(item.play || item.url);
  return (
    <Entry>
      <Link to={item.url} viewTransition state={{ category: item.category }}>
        <Art>
          <TitlePoster item={item} wide />
          {item.url.includes("/play/") && <PiPlayFill />}
          {progress && <progress aria-label="Watched" value={progress.position} max={progress.duration} />}
        </Art>
        <div>
          <strong>{item.title}</strong>
          <small>{subtitle}</small>
        </div>
      </Link>
      {children}
    </Entry>
  );
}
