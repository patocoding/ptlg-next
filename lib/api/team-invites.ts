import { api } from "./axios";

export type TeamInviteStatus = 0 | 1 | 2;

export type TeamInvite = {
  id: number;
  teamId: number;
  teamName: string;
  playerId: number;
  playerName: string;
  invitedByUserId: number;
  invitedByUserName: string;
  status: TeamInviteStatus;
  createdAt: string;
  respondedAt: string | null;
};

export type CreateTeamInvitePayload = {
  playerId: number;
};

export async function createTeamInvite(
  teamId: number,
  payload: CreateTeamInvitePayload,
): Promise<TeamInvite> {
  const { data } = await api.post<TeamInvite>(
    `/api/teams/${teamId}/invites`,
    payload,
  );
  return data;
}

export async function listTeamInvites(teamId: number): Promise<TeamInvite[]> {
  const { data } = await api.get<TeamInvite[]>(`/api/teams/${teamId}/invites`);
  return data;
}

export async function cancelTeamInvite(
  teamId: number,
  inviteId: number,
): Promise<void> {
  await api.delete(`/api/teams/${teamId}/invites/${inviteId}`);
}

export async function listReceivedTeamInvites(): Promise<TeamInvite[]> {
  const { data } = await api.get<TeamInvite[]>("/api/team-invites/received");
  return data;
}

export async function acceptTeamInvite(inviteId: number): Promise<void> {
  await api.post(`/api/team-invites/${inviteId}/accept`);
}

export async function rejectTeamInvite(inviteId: number): Promise<void> {
  await api.post(`/api/team-invites/${inviteId}/reject`);
}
