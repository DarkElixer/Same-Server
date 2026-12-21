import { Popover } from "@base-ui/react/popover";
import { useMobileSheet } from "./useMobileSheet";
import { MobileSheet } from "./MobileSheet";
import { PiCaretDownBold, PiCheckBold } from "react-icons/pi";
import { useState } from "react";
import styled from "styled-components";

const Trigger = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
  gap: 1rem;
  font-size: 1.4rem;
  white-space: nowrap;
  strong {
    font-weight: inherit;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  font-weight: 600;
  background: #f2a4d114;
  color: inherit;
  border: 1px solid #f2a4d138;
  border-radius: 99rem;
  padding: 0 1.5rem;
  &:hover,
  &[data-popup-open] {
    background: #f2a4d126;
  }
  min-height: 4.4rem;
  cursor: pointer;
  svg {
    flex: none;
    font-size: 1.4rem;
    color: #f2a4d1;
    @media (prefers-reduced-motion: no-preference) {
      transition: transform 180ms ease;
    }
  }
  &[data-popup-open] svg {
    transform: rotate(180deg);
  }
`;

const Seasons = styled.div`
  width: min(34rem, 92vw);
  @media (prefers-reduced-motion: no-preference) {
    transition:
      opacity 160ms ease,
      transform 160ms ease;
    &[data-starting-style],
    &[data-ending-style] {
      opacity: 0;
      transform: translateY(-0.5rem);
    }
  }
  max-height: min(46rem, var(--available-height));
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #67516a transparent;
  background: #241b2a;
  color: #faf6fc;
  border: 1px solid #ffffff1f;
  border-radius: 1.6rem;
  box-shadow: 0 12px 40px #0006;
  padding: 0 1rem 1rem;
  font-size: 1.5rem;
  section {
    position: sticky;
    top: 0;
    background: #241b2a;
    padding: 1rem 0;
    display: grid;
    gap: 0.8rem;
  }
  a,
  > button {
    width: 100%;
    color: inherit;
    background: transparent;
    border: none;
    font: inherit;
    cursor: pointer;
    gap: 1rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 1.4rem;
    border-radius: 1rem;
    min-height: 4.4rem;
  }
  a:hover,
  > button:hover {
    background: #ffffff0d;
  }
  a[aria-current],
  > button[aria-pressed="true"] {
    color: #ffbee4;
    background: #f2a4d11c;
  }
  [data-mobile-sheet] & {
    width: 100%;
    overflow-x: hidden;
    max-height: none;
    min-height: 0;
    border: none;
    border-radius: 0;
    box-shadow: none;
    font-size: 1.6rem;
    padding: 0 1rem 1.2rem;
    a,
    > button {
      min-height: 5rem;
      white-space: normal;
      overflow-wrap: anywhere;
      text-align: start;
      line-height: 1.35;
      svg { flex: none; }
    }
    section {
      grid-template-columns: minmax(0, 1fr);
      z-index: 1;
    }
    @media (max-height: 480px) {
      section {
        position: static;
      }
    }
  }
`;

const Options = styled(Seasons)`
  width: max-content;
  min-width: var(--anchor-width);
  max-width: 92vw;
  padding: 0.6rem;
`;

export function SeriesMenu({ label, selected, open, setOpen, children, searchable = false }) {
  const mobile = useMobileSheet();
  const button = (
    <Trigger type="button" aria-label={label + ", " + selected}>
      <strong>{selected}</strong>
      <PiCaretDownBold />
    </Trigger>
  );
  if (mobile) {
    return (
      <MobileSheet label={label} open={open} onOpenChange={setOpen} trigger={button}>
        <Seasons>{children}</Seasons>
      </MobileSheet>
    );
  }
  const Panel = searchable ? Seasons : Options;
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger render={button} />
      <Popover.Portal>
        <Popover.Positioner align="start" sideOffset={6} style={{ zIndex: searchable ? 3000 : 3001 }}>
          <Popover.Popup render={<Panel />} aria-label={label}>
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export default function SeriesDropdown({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const selected = options.find(([id]) => id === value) ?? options[0];
  return (
    <SeriesMenu label={label} selected={selected[1]} open={open} setOpen={setOpen}>
      {options.map(([id, text]) => (
        <button
          type="button"
          key={id}
          aria-pressed={id === selected[0]}
          onClick={() => {
            setOpen(false);
            if (id !== selected[0]) onChange(id);
          }}
        >
          {text}
          {id === selected[0] && <PiCheckBold />}
        </button>
      ))}
    </SeriesMenu>
  );
}
