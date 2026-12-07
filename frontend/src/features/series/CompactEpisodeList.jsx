import { Link } from "react-router-dom";
import { portal } from "../../constants/servicesConstants";
import { preLen } from "../../util/helper";
import Image from "../../ui/Image";
import Group from "../../ui/Group";
import MiniLoader from "../../ui/MiniLoader";

function CompactEpisodeList({
  episodes,
  currentEpisodeId,
  seriesName,
  seasonNo,
  screenshotsId,
  allSeasonData,
  selectedEpisodeRange,
  setSelectedEpisodeRange,
  isPageLoading,
}) {
  if (!isPageLoading && !episodes?.length && !allSeasonData) return null;

  return (
    <aside className="compact-episode-list-container" aria-label="Season episodes">
      <div className="compact-list-header">
        <h2 className="compact-list-title">Episodes</h2>
        {isPageLoading && <span role="status" aria-label="Loading episodes"><MiniLoader /></span>}
      </div>

      {allSeasonData && (
        <div className="compact-pagination">
          <Group
            allowAll={false}
            data={{ pages: [{ data: allSeasonData.data }] }}
            selectedEpisodeRange={selectedEpisodeRange}
            setSelectedEpisodeRange={setSelectedEpisodeRange}
          />
        </div>
      )}

      <div className="compact-episode-grid">
        {episodes?.map((episode) => {
          const isCurrent = String(episode.id) === String(currentEpisodeId);
          const episodeUrl = `/series/${seriesName}/${seasonNo}/play/episode-${episode.series_number}-${episode.id}`;

          return (
            <Link
              key={episode.id}
              to={episodeUrl}
              replace
              aria-current={isCurrent ? "page" : undefined}
              className={`compact-episode-item ${isCurrent ? "active" : ""}`}
            >
              <div className="compact-episode-thumb">
                <Image
                  src={`${portal}/stalker_portal/screenshots/${preLen(
                    screenshotsId
                  )}`}
                  altText=""
                />
                {isCurrent && <div className="now-playing-badge">Playing</div>}
              </div>
              <div className="compact-episode-info">
                <span className="compact-episode-number">
                  E{episode.series_number}
                </span>
                <span className="compact-episode-name" title={episode.name}>
                  {episode.name}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}

export default CompactEpisodeList;
