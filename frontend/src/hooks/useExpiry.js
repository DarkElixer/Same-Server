import { useQuery } from "@tanstack/react-query";
import { getProfile } from "../services/apiIptv";

export function useExpiry() {
  const { data } = useQuery({ queryKey: ["profile"], queryFn: getProfile, staleTime: 60 * 60 * 1000 });
  const date = new Date(data?.expiry || NaN);
  const remaining = date.getTime() - Date.now();
  if (Number.isNaN(remaining)) return { soon: false, label: null };
  const day = date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  return { soon: remaining <= 7 * 86400000, label: remaining < 0 ? "Expired" : `Expires ${day}` };
}
