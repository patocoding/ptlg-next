import { isAxiosError } from "axios";
import { getMyPlayer } from "@/lib/api/players";
import { getStoredUser } from "@/lib/auth/token";
import { api } from "./axios";

export type CreateTeamEligibility = {
  canCreate: boolean;
  reason?: string;
};

export type TeamSport = "Society" | "Basketball";

export type Team = {
  id: number;
  ownerUserId: number;
  ownerName: string;
  name: string;
  abbreviation: string | null;
  sport: TeamSport;
  description: string | null;
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TeamPlayer = {
  playerId: number;
  playerName: string;
  jerseyNumber: number | null;
  position: string | null;
  isCaptain: boolean;
  isActive: boolean;
  joinedAt: string;
};

export type TeamPayload = {
  name: string;
  abbreviation?: string;
  sport: TeamSport;
  description?: string;
  logoUrl?: string;
};

export type ListTeamsParams = {
  sport?: TeamSport;
  search?: string;
};

export async function createTeam(payload: TeamPayload): Promise<Team> {
  const { data } = await api.post<Team>("/api/teams", payload);
  return data;
}

export async function listTeams(params?: ListTeamsParams): Promise<Team[]> {
  const { data } = await api.get<Team[]>("/api/teams", { params });
  return data;
}

export async function getTeam(id: number): Promise<Team> {
  const { data } = await api.get<Team>(`/api/teams/${id}`);
  return data;
}

export async function updateTeam(
  id: number,
  payload: TeamPayload,
): Promise<Team> {
  const { data } = await api.put<Team>(`/api/teams/${id}`, payload);
  return data;
}

export type UpdateTeamPlayerPayload = {
  jerseyNumber?: number;
  position?: string;
};

export async function getTeamPlayers(id: number): Promise<TeamPlayer[]> {
  const { data } = await api.get<TeamPlayer[]>(`/api/teams/${id}/players`);
  return data;
}

export async function updateTeamPlayer(
  teamId: number,
  playerId: number,
  payload: UpdateTeamPlayerPayload,
): Promise<TeamPlayer> {
  const { data } = await api.put<TeamPlayer>(
    `/api/teams/${teamId}/players/${playerId}`,
    payload,
  );
  return data;
}

export async function leaveTeam(teamId: number): Promise<void> {
  await api.post(`/api/teams/${teamId}/leave`);
}

export async function removeTeamPlayer(
  teamId: number,
  playerId: number,
): Promise<void> {
  await api.delete(`/api/teams/${teamId}/players/${playerId}`);
}

export async function getCreateTeamEligibility(): Promise<CreateTeamEligibility> {
  const user = getStoredUser();

  if (!user) {
    return { canCreate: false };
  }

  const teams = await listTeams();

  if (teams.some((team) => team.ownerUserId === user.id)) {
    return {
      canCreate: false,
      reason: "Você já possui um time e não pode criar outro.",
    };
  }

  try {
    const player = await getMyPlayer();
    const rosters = await Promise.all(
      teams.map((team) =>
        getTeamPlayers(team.id).catch(() => [] as TeamPlayer[]),
      ),
    );

    const isPlayerOnTeam = rosters.some((roster) =>
      roster.some(
        (member) => member.playerId === player.id && member.isActive,
      ),
    );

    if (isPlayerOnTeam) {
      return {
        canCreate: false,
        reason: "Você já é jogador de um time e não pode criar outro.",
      };
    }
  } catch (error) {
    if (!isAxiosError(error) || error.response?.status !== 404) {
      throw error;
    }
  }

  return { canCreate: true };
}
