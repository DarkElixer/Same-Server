import styled from "styled-components";
import { useQuery } from "@tanstack/react-query";
import { getProfile } from "../services/apiIptv";
import { pill } from "../styles/mixins";

const ExpiryTag = styled.span`
  ${pill}
  cursor: default;
  padding: 0.5rem 1.2rem;
  font-size: 1.15rem;
  @media (max-width: 420px) {
    font-size: 1rem;
    padding: 0.4rem;
  }
  font-weight: 700;
  color: ${({ $soon }) => ($soon ? "#fca5a5" : "rgba(255, 255, 255, 0.85)")};
`;

export default function Expiry() {
  const { data } = useQuery({ queryKey: ["profile"], queryFn: getProfile, staleTime: 60 * 60 * 1000 });
  const date = data?.expiry ? new Date(data.expiry) : null;
  if (!date || isNaN(date)) return null; // portal may send free text like "Unlimited"
  const days = Math.ceil((date - Date.now()) / 86400000);
  const label =
    days < 0
      ? "Expired"
      : `Expires ${date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`;
  return <ExpiryTag $soon={days <= 7}>{label}</ExpiryTag>;
}
