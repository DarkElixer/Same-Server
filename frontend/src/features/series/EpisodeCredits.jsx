import styled from "styled-components";

const Credits = styled.aside`
  margin: 2rem auto;
  max-width: var(--page-max);
  padding: 0 var(--page-px);
  .compact-episode-list-container & {
    padding: 0;
    font-size: 1.15rem;
  }
  font-size: 1.3rem;
  line-height: 1.5;
  color: var(--muted);
  img {
    width: 9rem;
    vertical-align: middle;
    margin-right: 1rem;
  }
`;

export default function EpisodeCredits({ metadata, tmdbSeason }) {
  if (!metadata?.id && !metadata?.maze && !metadata?.sony) return null;
  return (
    <Credits aria-label="Episode credits">
      {metadata.id && (
        <>
          <a href={`https://www.themoviedb.org/tv/${metadata.id}/season/${tmdbSeason}`}>
            <img
              alt="TMDB"
              src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
            />
          </a>
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </>
      )}
      {metadata.sony && (
        <div>
          Episode details from <a href="https://www.sonyliv.com/">Sony LIV</a>
        </div>
      )}
      {metadata.maze && (
        <div>
          Episode details from <a href={`https://www.tvmaze.com/shows/${metadata.maze}`}>TVmaze</a>
          {" · "}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA</a>
        </div>
      )}
    </Credits>
  );
}
