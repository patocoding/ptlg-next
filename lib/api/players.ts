import { api } from "./axios";

export type Player = {
  id: number;
  userId: number;
  name: string;
  birthDate: string | null;
  heightCm: number | null;
  createdAt: string;
  updatedAt: string;
};

export type CreatePlayerPayload = {
  name: string;
  birthDate?: string;
  heightCm?: number;
};

export async function createPlayer(
  payload: CreatePlayerPayload,
): Promise<Player> {
  const { data } = await api.post<Player>("/api/players", payload);
  return data;
}

export async function getMyPlayer(): Promise<Player> {
  const { data } = await api.get<Player>("/api/players/me");
  return data;
}

export async function listPlayers(search?: string): Promise<Player[]> {
  const { data } = await api.get<Player[]>("/api/players", {
    params: { search },
  });
  return data;
}
