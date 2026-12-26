import { PiUserBold } from "react-icons/pi";
import { NavLink } from "react-router-dom";
import styled from "styled-components";
import { useExpiry } from "../hooks/useExpiry";

const Warning = styled.i`
  position: absolute;
  top: 0.2rem;
  right: 0.2rem;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.accent};
`;

export default function Expiry() {
  const { soon, label } = useExpiry();
  return (
    <NavLink viewTransition to="/account" aria-label={soon ? `Account, ${label}` : "Account"} title="Account">
      <PiUserBold aria-hidden="true" />
      <span>Account</span>
      {soon && <Warning />}
    </NavLink>
  );
}
