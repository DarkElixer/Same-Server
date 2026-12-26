import { PiCaretRightBold, PiClockCounterClockwiseBold, PiHeartBold, PiUserBold } from "react-icons/pi";
import { Link, useOutletContext } from "react-router-dom";
import styled from "styled-components";
import { useExpiry } from "../../hooks/useExpiry";
import { press } from "../../styles/mixins";
import ScreenHeader from "../../ui/ScreenHeader";
import Segmented from "../../ui/Segmented";
import { getContinueWatching } from "../../util/continueWatching";
import { useFavorites } from "../../util/favorites";
import { getHistory } from "../../util/history";

const Profile = styled.div.attrs({ "data-reveal": "" })`
  display: grid;
  gap: 1rem;
  max-width: 60rem;
  margin: 2rem auto 4rem;
  padding-inline: var(--page-px);

  h2 {
    margin: 1.8rem 0.4rem 0;
    font-size: 1.4rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const Avatar = styled.span`
  display: grid;
  place-items: center;
  justify-self: center;
  width: 8.8rem;
  height: 8.8rem;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface};
  font-size: 3.6rem;
`;

const Plan = styled.p`
  justify-self: center;
  margin-bottom: 1rem;
  padding: 0.8rem 1.4rem;
  border-radius: 99rem;
  background: ${({ $soon, theme }) => ($soon ? theme.colors.tint : theme.colors.surface)};
  color: ${({ $soon, theme }) => ($soon ? theme.colors.accentSoft : theme.colors.text)};
  font-size: 1.4rem;
  font-weight: 700;
`;

const Card = styled.div`
  overflow: hidden;
  border-radius: 2rem;
  background: ${({ theme }) => theme.colors.surface};
`;

const Stats = styled(Card).attrs({ as: "dl" })`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 1.6rem 0;
  text-align: center;

  div {
    display: flex;
    flex-direction: column-reverse;
    gap: 0.3rem;
  }
  div + div {
    border-left: 1px solid ${({ theme }) => theme.colors.border};
  }
  dt {
    font-size: 1.25rem;
    color: ${({ theme }) => theme.colors.muted};
  }
  dd {
    margin: 0;
    font-size: 2rem;
    font-weight: 700;
  }
`;

const Row = styled(Link)`
  ${press}
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 1.4rem;
  min-height: 6.8rem;
  padding: 1rem 1.6rem 1rem 1.2rem;
  font-size: 1.6rem;
  font-weight: 700;

  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }
  &:hover {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }
  &:focus-visible {
    outline-offset: -3px;
  }
  > span {
    display: grid;
    place-items: center;
    width: 4.2rem;
    height: 4.2rem;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.surfaceRaised};
    font-size: 1.9rem;
  }
  small {
    display: block;
    margin-top: 0.3rem;
    font-size: 1.3rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.muted};
  }
  > svg {
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const LayoutChoice = styled(Card)`
  display: grid;
  gap: 1.2rem;
  padding: 1.6rem;

  > div {
    width: 100%;
    max-width: none;
  }
  p {
    font-size: 1.3rem;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default function Account() {
  const { tv, toggleLayout } = useOutletContext();
  const { soon, label } = useExpiry();
  const saved = useFavorites().length;
  const watched = getHistory().length;
  const unfinished = getContinueWatching().length;

  return (
    <>
      <ScreenHeader title="Account" />
      <Profile>
        <Avatar aria-hidden="true">
          <PiUserBold />
        </Avatar>
        {label && <Plan $soon={soon}>{label}</Plan>}
        <Stats>
          <div>
            <dt>Saved</dt>
            <dd>{saved}</dd>
          </div>
          <div>
            <dt>Watched</dt>
            <dd>{watched}</dd>
          </div>
          <div>
            <dt>In progress</dt>
            <dd>{unfinished}</dd>
          </div>
        </Stats>

        <h2>Library</h2>
        <Card>
          <Row viewTransition to="/my-list">
            <span aria-hidden="true">
              <PiHeartBold />
            </span>
            <div>
              My List
              <small>{count(saved, "saved item", "saved items")}</small>
            </div>
            <PiCaretRightBold aria-hidden="true" />
          </Row>
          <Row viewTransition to="/history">
            <span aria-hidden="true">
              <PiClockCounterClockwiseBold />
            </span>
            <div>
              Watch history
              <small>{count(watched, "recent title", "recent titles")}</small>
            </div>
            <PiCaretRightBold aria-hidden="true" />
          </Row>
        </Card>

        <h2>Layout</h2>
        <LayoutChoice>
          <Segmented
            label="Layout"
            options={[[false, "Standard"], [true, "TV"]]}
            value={tv}
            onChange={(next) => next !== tv && toggleLayout()}
          />
          <p>TV layout has larger text and works with a remote.</p>
        </LayoutChoice>
      </Profile>
    </>
  );
}
