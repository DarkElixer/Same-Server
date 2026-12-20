import styled from "styled-components";

export const Controls = styled.div`
  --edge: clamp(12px, 3cqw, 56px);
  --pad: clamp(6px, 4cqh, 40px);
  --rose: ${({ theme }) => theme.colors.accent};
  position: absolute;
  inset: 0;
  color: white;
  background: linear-gradient(#090610dc, transparent 32%, transparent 60%, #090610ed);
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: none;
  transition: opacity 180ms ease;

  button,
  input,
  select,
  label {
    pointer-events: ${({ $visible }) => ($visible ? "auto" : "none")};
  }
  input {
    accent-color: var(--rose);
    cursor: pointer;
  }
  button:focus-visible,
  input:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--rose);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const IconButton = styled.button`
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 0;
  padding: 0;
  background: transparent;
  color: white;
  cursor: pointer;
  font-size: 24px;
  &:hover,
  &[aria-expanded="true"] {
    background: #ffffff21;
  }
  &:active {
    transform: scale(0.94);
  }
`;

export const Header = styled.div`
  position: absolute;
  inset: var(--pad) var(--edge) auto;
  display: flex;
  align-items: center;
  gap: clamp(6px, 1cqw, 18px);
  text-shadow: 0 1px 5px #000;
  > button:first-child {
    background: #120e1980;
  }
  > button:first-child:hover {
    background: #352639;
  }
  > button:last-child {
    flex-shrink: 0;
  }
  > div {
    flex: 1;
    min-width: 0;
  }
  h1,
  span {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    margin: 0;
    line-height: 1.35;
  }
  h1 {
    font-size: clamp(15px, 1.65cqw, 28px);
    font-weight: 600;
  }
  div span {
    font-size: clamp(12px, 1.1cqw, 16px);
    color: #e5dae9;
  }
`;

export const Transport = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  gap: clamp(18px, 4cqw, 72px);
  align-items: center;
  button {
    background: #0c071066;
    width: clamp(46px, 7cqh, 62px);
    height: auto;
    aspect-ratio: 1;
  }
  button:hover {
    background: #271c30c9;
  }
  button svg,
  button span {
    grid-area: 1 / 1;
  }
  button svg {
    font-size: 34px;
  }
  button span {
    font: 600 11px/1 sans-serif;
    padding-top: 2px;
  }
  button[data-primary] {
    width: clamp(56px, 10cqh, 86px);
    background: linear-gradient(145deg, #ffe6f8, var(--rose));
    color: #321829;
    box-shadow: 0 4px 24px #0004;
  }
  button[data-primary]:hover {
    filter: brightness(1.1);
  }
  @container (height < 300px) {
    top: 45%;
  }
`;

export const Bar = styled.div`
  position: absolute;
  inset: auto var(--edge) var(--pad);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  pointer-events: ${({ $visible }) => ($visible ? "auto" : "none")};
`;

export const Timeline = styled.div`
  display: flex;
  align-items: center;
  gap: clamp(10px, 1.2cqw, 24px);
  font-size: clamp(12px, 1cqw, 16px);
  text-shadow: 0 1px 4px black;
  margin-bottom: clamp(0px, 1.5cqh, 18px);
  > div {
    position: relative;
    flex: 1;
  }
  input {
    display: block;
    appearance: none;
    border: none;
    margin: 0;
    width: 100%;
    height: 32px;
    background: linear-gradient(
        to right,
        var(--rose) var(--played),
        #ffffff94 var(--played) var(--loaded),
        #ffffff40 var(--loaded)
      )
      center / 100% 5px no-repeat;
  }
  input::-webkit-slider-thumb {
    appearance: none;
    background: var(--rose);
    width: 14px;
    height: 14px;
    border-radius: 50%;
  }
  input::-moz-range-thumb {
    background: var(--rose);
    border: none;
  }
  output {
    position: absolute;
    bottom: 100%;
    transform: translateX(-50%);
    padding: 5px 10px;
    border-radius: 8px;
    background: #201624;
    pointer-events: none;
  }
`;

export const Tools = styled.div`
  display: flex;
  align-items: center;
  gap: clamp(0px, 0.5cqw, 12px);
  > input {
    width: clamp(58px, 9cqw, 140px);
  }
  > button[aria-expanded] {
    width: auto;
    padding: 0 10px;
    border-radius: 12px;
    font: inherit;
  }
  > div {
    flex: 1;
  }
  select {
    background: transparent;
    color: white;
    font: inherit;
    border: none;
    cursor: pointer;
    height: 44px;
    padding: 0 6px;
  }
  option {
    background: #211927;
  }
  [data-aspect] {
    position: relative;
    display: grid;
    place-items: center;
    border-radius: 1rem;
    svg {
      position: absolute;
      left: 0.55em;
      font-size: 1.4em;
      pointer-events: none;
    }
    select {
      padding-left: 2.7em;
      border-radius: inherit;
    }
    &:hover, &:focus-within {
      background: #ffffff1a;
    }
  }
  @container (width < 640px) {
    [data-aspect] svg {
      left: auto;
      font-size: 22px;
    }
    [data-aspect] select {
      appearance: none;
      width: 44px;
      padding: 0;
      color: transparent;
    }
    [data-aspect] option {
      color: white;
    }
  }
  @container (width < 560px) {
    > input {
      display: none;
    }
  }
  @container (width < 430px) {
    font-size: 12px;
    select {
      padding: 0;
      max-width: 64px;
    }
    > button[aria-expanded] {
      padding: 0 4px;
    }
  }
  @container (width < 365px) {
    gap: 0;
    > button:not([aria-expanded]), [data-aspect] select {
      width: 35px;
    }
  }
`;

export const BoostPanel = styled.div`
  position: absolute;
  bottom: 52px;
  left: 0;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;
  width: min(280px, 100%);
  background: #211927;
  border: 1px solid #ffffff26;
  padding: 18px;
  border-radius: 16px;
  box-shadow: 0 10px 40px #0006;
  input {
    grid-row: 2;
    grid-column: 1 / -1;
    width: 100%;
  }
  output {
    color: var(--rose);
  }
`;
