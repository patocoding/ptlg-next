import type { TeamSport } from "@/lib/api/teams";

export type DesiredPosition = {
  sport: TeamSport;
  position: string;
};

export const SOCIETY_POSITIONS = [
  "Goleiro",
  "Zagueiro",
  "Lateral",
  "Volante",
  "Meia",
  "Atacante",
] as const;

export const BASKETBALL_POSITIONS = [
  "Armador",
  "Ala-Armador",
  "Ala",
  "Ala-Pivô",
  "Pivô",
] as const;

export function getSportLabel(sport: TeamSport) {
  return sport === "Society" ? "Futebol Society" : "Basquete";
}

export function getPositionsForSport(sport: TeamSport): readonly string[] {
  return sport === "Society" ? SOCIETY_POSITIONS : BASKETBALL_POSITIONS;
}

export function filterPositionsBySport(
  positions: DesiredPosition[],
  sport: TeamSport,
): DesiredPosition[] {
  return positions.filter((item) => item.sport === sport);
}
