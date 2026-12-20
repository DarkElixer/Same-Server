import { useEffect, useState } from "react";
import styled from "styled-components";
import CatalogState from "./CatalogState";
import { BackLink } from "./catalogStyles";

const Screen = styled.main`
  min-height: 100dvh;
  display: grid;
  align-content: center;
  justify-items: center;
  background: ${({ theme }) => theme.colors.background};

  section {
    justify-items: center;
    text-align: center;
    min-height: auto;
  }

  > a {
    justify-self: center;
  }
`;

export default function PlaybackUnavailable({ title, retry, backTo, backLabel }) {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const resume = () => {
      setOnline(true);
      retry();
    };
    const wait = () => setOnline(false);
    window.addEventListener("online", resume);
    window.addEventListener("offline", wait);
    return () => {
      window.removeEventListener("online", resume);
      window.removeEventListener("offline", wait);
    };
  }, [retry]);
  return (
    <Screen>
      {online ? (
        <CatalogState
          title={title}
          description="This stream is unavailable right now. Retry or choose another title."
          retry={retry}
        />
      ) : (
        <h2 role="status">Waiting for internet…</h2>
      )}
      <BackLink to={backTo}>{backLabel}</BackLink>
    </Screen>
  );
}
