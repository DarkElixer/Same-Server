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
  return (
    <Screen>
      <CatalogState title={title} description="The stream couldn’t be opened. Try connecting again." retry={retry} />
      <BackLink to={backTo}>{backLabel}</BackLink>
    </Screen>
  );
}
