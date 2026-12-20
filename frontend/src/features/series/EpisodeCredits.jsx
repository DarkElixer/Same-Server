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
  color: #c2b6c7;
  img {
    width: 9rem;
    vertical-align: middle;
    margin-right: 1rem;
  }
`;

export default function EpisodeCredits({ metadata, tmdbSeason }) {
  if (!metadata?.id) return null;
  return (
    <Credits aria-label="Episode credits">
      <a href={`https://www.themoviedb.org/tv/${metadata.id}/season/${tmdbSeason}`}>
        <img
          alt="TMDB"
          src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
        />
      </a>
      This product uses the TMDB API but is not endorsed or certified by TMDB.
    </Credits>
  );
}
