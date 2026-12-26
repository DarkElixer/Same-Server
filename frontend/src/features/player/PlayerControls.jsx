import styled from "styled-components";

export const Controls = styled.div`
  --edge: clamp(12px, 3cqw, 56px);
  --pad: clamp(6px, 4cqh, 40px);
  position: absolute;
  inset: 0;
  color: white;
  background: linear-gradient(rgba(15, 15, 17, 0.86), transparent 32%, transparent 60%, rgba(15, 15, 17, 0.92));
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: none;
  transition: opacity 220ms linear;

  button,
  input,
  select,
  label {
    pointer-events: ${({ $visible }) => ($visible ? "auto" : "none")};
  }
  input {
    accent-color: var(--brand);
    cursor: pointer;
  }
  button:focus-visible,
  input:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--on-tint);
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
  transition:
    background-color 220ms var(--ease-out),
    scale 180ms var(--ease-out);
  &:hover,
  &[aria-expanded="true"] {
    background: var(--scrim);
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
    background: var(--scrim);
  }
  > button:first-child:hover {
    background: var(--surface-raised);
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
    color: rgba(255, 255, 255, 0.86);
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
    background: var(--scrim);
    width: clamp(46px, 7cqh, 62px);
    height: auto;
    aspect-ratio: 1;
  }
  button:hover {
    background: var(--surface-raised);
  }
  button svg,
  button span {
    grid-area: 1 / 1;
  }
  button svg {
    font-size: 34px;
  }
  button span {
    font-size: 11px;
    font-weight: 700;
    line-height: 1;
    padding-top: 2px;
  }
  button[data-primary] {
    width: clamp(56px, 10cqh, 86px);
    background: var(--brand);
    color: var(--on-brand);
  }
  button[data-primary]:hover {
    background: var(--brand-press);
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
    touch-action: none;
    background:
      linear-gradient(to right, var(--brand) var(--played), transparent var(--played)) center / 100% 4px no-repeat,
      var(--loaded) center / 100% 6px no-repeat,
      linear-gradient(#ffffff40, #ffffff40) center / 100% 4px no-repeat;
  }
  input::-webkit-slider-thumb {
    appearance: none;
    background: var(--brand);
    width: 18px;
    height: 18px;
    border: 4px solid white;
    box-sizing: border-box;
    border-radius: 50%;
  }
  input::-moz-range-thumb {
    background: var(--brand);
    border: none;
  }
  output {
    --half: min(50%, clamp(56px, 10cqw, 98px), 16cqh);
    position: absolute;
    bottom: calc(100% + 4px);
    left: clamp(var(--half), var(--position), 100% - var(--half));
    transform: translateX(-50%);
    width: calc(2 * var(--half));
    text-align: center;
    font-variant-numeric: tabular-nums;
    color: white;
    text-shadow: 0 1px 4px black, 0 0 8px black;
    pointer-events: none;
    > span {
      display: block;
      position: relative;
    }
    canvas:not([hidden]) ~ small {
      display: none;
    }
    small {
      display: block;
      width: max-content;
      max-width: 100%;
      margin: 0 auto 5px;
      padding: 4px 6px;
      border-radius: 6px;
      background: var(--scrim);
    }
    canvas:not([hidden]) {
      display: block;
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: contain;
      background: var(--bg);
      border: 2px solid white;
      border-radius: 14px;
      box-shadow: 0 4px 18px #0008;
      margin-bottom: 5px;
    }
    canvas + canvas {
      position: absolute;
      inset: 0;
      box-shadow: none;
    }
  }
`;

export const Tools = styled.div`
  display: flex;
  align-items: center;
  gap: clamp(0px, 0.5cqw, 12px);
  > input {
    width: clamp(58px, 9cqw, 140px);
  }
  > div { flex: 1; }
  @container (width < 560px) {
    > input { display: none; }
  }
`;

export const BoostPanel = styled.div`
  margin-top: 1rem;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;
  width: 100%;
  background: var(--surface);
  border: 1px solid var(--line);
  padding: 18px;
  border-radius: 20px;
  input {
    grid-row: 2;
    grid-column: 1 / -1;
    width: 100%;
  }
  output {
    color: var(--on-tint);
  }
`;
