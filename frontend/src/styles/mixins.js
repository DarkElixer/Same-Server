import { css } from "styled-components";

export const glass = css`
  background: ${({ theme }) => theme.colors.surface};
  backdrop-filter: ${({ theme }) => theme.blur.glass};
  -webkit-backdrop-filter: ${({ theme }) => theme.blur.glass};
  border: 1px solid ${({ theme }) => theme.colors.border};

  @supports not (backdrop-filter: blur(1px)) {
    background: rgba(28, 25, 23, 0.92);
  }
`;

export const glassHi = css`
  background: linear-gradient(150deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.045));
  backdrop-filter: ${({ theme }) => theme.blur.glass};
  -webkit-backdrop-filter: ${({ theme }) => theme.blur.glass};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  box-shadow: ${({ theme }) => theme.shadows.glass};

  @supports not (backdrop-filter: blur(1px)) {
    background: rgba(41, 37, 36, 0.94);
  }
`;

export const tile = css`
  position: relative;
  border-radius: ${({ theme }) => theme.radii.md};
  overflow: hidden;
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.03));
  border: 1px solid rgba(255, 255, 255, 0.09);
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    box-shadow: ${({ theme }) => theme.shadows.lift};
    transform: translateY(-2px);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: border-color 0.15s linear, box-shadow 0.15s linear;
    &:hover {
      transform: none;
    }
  }
`;

export const pill = css`
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.8rem 1.4rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  font: 500 1.3rem/1 "Inter", sans-serif;
  color: ${({ theme }) => theme.colors.muted};
  background: ${({ theme }) => theme.colors.surface};
  backdrop-filter: ${({ theme }) => theme.blur.glass};
  -webkit-backdrop-filter: ${({ theme }) => theme.blur.glass};
  border: 1px solid ${({ theme }) => theme.colors.border};
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
  white-space: nowrap;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceRaised};
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const pillOn = css`
  ${pill}
  background: ${({ theme }) => theme.colors.text};
  border-color: ${({ theme }) => theme.colors.text};
  color: ${({ theme }) => theme.colors.background};

  &:hover {
    background: ${({ theme }) => theme.colors.text};
    color: ${({ theme }) => theme.colors.background};
  }
`;

export const ctaButton = css`
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1.2rem 2.2rem;
  border-radius: ${({ theme }) => theme.radii.md};
  font: 700 1.4rem/1 "Inter", sans-serif;
  color: ${({ theme }) => theme.colors.textOnLight};
  background: ${({ theme }) => theme.colors.accent};
  border: none;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
    transform: translateY(-2px);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: background 0.15s linear;
    &:hover {
      transform: none;
    }
  }
`;

export const eyebrow = css`
  font: 600 1.1rem/1 "JetBrains Mono", monospace;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.faint};
`;
