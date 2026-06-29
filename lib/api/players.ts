import { api } from "./axios";
import type { DesiredPosition } from "@/lib/players/positions";
import type { TeamSport } from "@/lib/api/teams";

export type Player = {
  id: number;
  userId: number;
  name: string;
  birthDate: string | null;
  heightCm: number | null;
  desiredPositions: DesiredPosition[];
  createdAt: string;
  updatedAt: string;
};

export type PlayerPayload = {
  name: string;
  birthDate?: string;
  heightCm?: number;
  desiredPositions: DesiredPosition[];
};

export type ListPlayersParams = {
  search?: string;
  sport?: TeamSport;
};

export async function createPlayer(payload: PlayerPayload): Promise<Player> {
  const { data } = await api.post<Player>("/api/players", payload);
  return data;
}

export async function updateMyPlayer(payload: PlayerPayload): Promise<Player> {
  const { data } = await api.put<Player>("/api/players/me", payload);
  return data;
}

export async function getMyPlayer(): Promise<Player> {
  const { data } = await api.get<Player>("/api/players/me");
  return data;
}

export async function listPlayers(
  params?: ListPlayersParams,
): Promise<Player[]> {
  const { data } = await api.get<Player[]>("/api/players", { params });
  return data;
}
