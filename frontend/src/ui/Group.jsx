import styled from "styled-components";
import { FilterButton } from "./catalogStyles";

const StyledGroup = styled.div`
  display: flex;
  gap: 0.6rem;
  overflow-x: auto;
  padding: 0.3rem 0.3rem 0.7rem;

  button {
    flex: none;
  }
`;

function Group({ setSelectedEpisodeRange, selectedEpisodeRange, data, allowAll = true, ascending = false }) {
  const episodes = data?.pages?.[0]?.data?.[0]?.series;
  if (!episodes?.length || episodes.length <= 14) return null;

  const pageSize = 14;
  const groupsCount = Math.ceil(episodes.length / pageSize);
  const showAll = selectedEpisodeRange.end === Infinity;

  return (
    <StyledGroup role="group" aria-label="Episode range">
      {allowAll && (
        <FilterButton
          type="button"
          $active={showAll}
          aria-pressed={showAll}
          onClick={() => setSelectedEpisodeRange({ start: 1, end: Infinity })}
        >
          All episodes
        </FilterButton>
      )}
      {Array.from({ length: groupsCount }, (_, index) => {
        const page = ascending ? groupsCount - 1 - index : index;
        const first = episodes[page * pageSize];
        const last = episodes[Math.min((page + 1) * pageSize, episodes.length) - 1];
        const start = Math.min(first, last);
        const end = Math.max(first, last);

        return (
          <EpisodeRange
            key={index}
            start={start}
            end={end}
            setSelectedEpisodeRange={setSelectedEpisodeRange}
            groupNo={index + 1}
            isSelected={!showAll && selectedEpisodeRange.start === index + 1}
          />
        );
      })}
    </StyledGroup>
  );
}

function EpisodeRange({ start, end, groupNo, setSelectedEpisodeRange, isSelected }) {
  return (
    <FilterButton
      type="button"
      onClick={() => setSelectedEpisodeRange({ start: groupNo, end: groupNo })}
      $active={isSelected}
      aria-pressed={isSelected}
    >
      {start === end ? start : `${start}–${end}`}
    </FilterButton>
  );
}

export default Group;
