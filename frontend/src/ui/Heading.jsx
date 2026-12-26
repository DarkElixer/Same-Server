import styled, { css } from "styled-components";

// Type scale per docs/DESIGN.md.
// Sizes are fluid (clamp) so they scale with viewport instead of jumping at breakpoints.
const styles = {
  display: css`
    font: 700 clamp(2.8rem, 1.6vw + 2rem, 4.2rem)/1.2 "Urbanist", sans-serif;
    letter-spacing: -0.02em;
    color: ${({ theme }) => theme.colors.text};
  `,
  heading: css`
    font-size: 2rem;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.text};
  `,
  title: css`
    font-size: clamp(1.3rem, 0.4vw + 1.1rem, 1.5rem);
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text};
  `,
  error: css`
    font-size: clamp(1.4rem, 0.6vw + 1.1rem, 1.7rem);
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text};
    text-align: center;
  `,
};

export const Heading = styled.h1`
  margin: 0;
  display: inline-block;
  line-height: 1.3;
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  ${(prop) => styles[prop.$type]}
`;
