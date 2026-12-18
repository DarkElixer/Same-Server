import { Link } from "react-router-dom";
import styled from "styled-components";
import { tile } from "../styles/mixins";

export const Box = styled(Link)`
  ${tile}
  display: block;
  width: 100%;
  height: 100%;
  color: ${({ theme }) => theme.colors.text};

  &:focus-visible {
    outline-offset: -3px;
  }

  a > span { bottom: 4.8rem; }
  & p {
    position: absolute;
    inset: auto 0 0;
    box-sizing: content-box;
    max-block-size: 2.8em;
    text-align: left;
    padding-inline: 1rem;
    /* Space above and below the text stays outside the line clamp. */
    border-block: 0.8rem solid transparent;
    line-height: 1.4;
    background: #271e2d; height: 3.2rem;
    font-size: clamp(1.2rem, 1vw + 0.9rem, 1.4rem);
    font-weight: 500;
    margin: 0;
    z-index: 2;

    /* Keep long names to two lines. */
    text-overflow: ellipsis;
    white-space: normal;
    overflow-wrap: anywhere;
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

`;
