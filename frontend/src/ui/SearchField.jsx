import { useRef } from "react";
import { PiMagnifyingGlassBold, PiXBold } from "react-icons/pi";
import styled from "styled-components";

const Field = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  height: 4.8rem;
  padding-left: 1.8rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid transparent;
  color: ${({ theme }) => theme.colors.muted};
  transition: border-color 220ms var(--ease-out);

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.accentSoft};
  }

  /* The magnifier gives its room to the text once there is some. */
  > svg {
    flex: none;
    width: 1.8rem;
    height: 1.8rem;
    margin-right: 0.9rem;
    transition:
      width 260ms var(--ease-out),
      margin 260ms var(--ease-out),
      opacity 180ms var(--ease-out);
  }
  &[data-filled] > svg {
    width: 0;
    margin-right: 0;
    opacity: 0;
  }

  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0 1.8rem 0 0;
    border: 0;
    outline: none;
    background: none;
    color: ${({ theme }) => theme.colors.text};
    font-size: 1.6rem;
    font-weight: 500;
  }
  input::placeholder {
    color: ${({ theme }) => theme.colors.muted};
  }
  input::-webkit-search-cancel-button {
    display: none;
  }

  button {
    flex: none;
    display: grid;
    place-items: center;
    width: 4.6rem;
    height: 4.6rem;
    border: 0;
    border-radius: 50%;
    background: none;
    color: inherit;
    font-size: 1.5rem;
    cursor: pointer;
  }
  button:hover {
    color: ${({ theme }) => theme.colors.text};
  }

  @media (prefers-reduced-motion: reduce) {
    > svg {
      transition: none;
    }
  }
`;

export default function SearchField({ label, placeholder = label, value, onChange, ...props }) {
  const input = useRef(null);
  return (
    <Field data-filled={value ? "" : undefined}>
      <PiMagnifyingGlassBold aria-hidden="true" />
      <input
        ref={input}
        type="search"
        enterKeyHint="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        {...props}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            input.current.focus();
          }}
        >
          <PiXBold aria-hidden="true" />
        </button>
      )}
    </Field>
  );
}
