import styled from "styled-components";
import { track, trackPill } from "../styles/mixins";

const Track = styled.div`
  ${track}
  display: grid;
  grid-template-columns: repeat(var(--count), 1fr);
  width: 100%;
  max-width: calc(12rem * var(--count));
  min-width: 0;

  &::before {
    content: "";
    ${trackPill}
    left: 0.4rem;
    width: calc((100% - 0.8rem) / var(--count));
    transform: translateX(calc(100% * var(--index)));
  }

  button {
    position: relative;
    min-height: 4.4rem;
    padding: 0 0.6rem;
    border: 0;
    border-radius: 99rem;
    background: none;
    color: ${({ theme }) => theme.colors.muted};
    font-size: 1.4rem;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
    transition:
      color 220ms var(--ease-out),
      scale 180ms var(--ease-out);
  }
  button:hover {
    color: ${({ theme }) => theme.colors.text};
  }
  button[aria-pressed="true"] {
    color: ${({ theme }) => theme.colors.onAccent};
  }
`;

// options: [[value, label], …]
export default function Segmented({ label, options, value, onChange }) {
  const index = Math.max(0, options.findIndex(([key]) => key === value));
  return (
    <Track role="group" aria-label={label} style={{ "--count": options.length, "--index": index }}>
      {options.map(([key, text], i) => (
        <button key={key} type="button" aria-pressed={i === index} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </Track>
  );
}
