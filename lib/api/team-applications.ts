import type { TeamSport } from "@/lib/api/teams";
import type { DesiredPosition } from "@/lib/players/positions";
import { api } from "./axios";

export type TeamApplicationStatus =
  | "Pending"
  | "Accepted"
  | "Rejected"
  | "Cancelled";

export type TeamApplication = {
  id: number;
  teamId: number;
  teamName: string;
  teamSport: TeamSport;
  playerId: number;
  playerName: string;
  playerDesiredPositions: DesiredPosition[];
  message: string;
  status: TeamApplicationStatus;
  createdAt: string;
  respondedAt: string | null;
};

export type CreateTeamApplicationPayload = {
  message: string;
};

export async function createTeamApplication(
  teamId: number,
  payload: CreateTeamApplicationPayload,
): Promise<TeamApplication> {
  const { data } = await api.post<TeamApplication>(
    `/api/teams/${teamId}/applications`,
    payload,
  );
  return data;
}

export async function listSentTeamApplications(): Promise<TeamApplication[]> {
  const { data } = await api.get<TeamApplication[]>(
    "/api/team-applications/sent",
  );
  return data;
}

export async function cancelTeamApplication(
  applicationId: number,
): Promise<void> {
  await api.delete(`/api/team-applications/${applicationId}`);
}

export async function listTeamApplications(
  teamId: number,
  status?: TeamApplicationStatus,
): Promise<TeamApplication[]> {
  const { data } = await api.get<TeamApplication[]>(
    `/api/teams/${teamId}/applications`,
    { params: { status } },
  );
  return data;
}

export async function acceptTeamApplication(
  teamId: number,
  applicationId: number,
): Promise<TeamApplication> {
  const { data } = await api.post<TeamApplication>(
    `/api/teams/${teamId}/applications/${applicationId}/accept`,
  );
  return data;
}

export async function rejectTeamApplication(
  teamId: number,
  applicationId: number,
): Promise<TeamApplication> {
  const { data } = await api.post<TeamApplication>(
    `/api/teams/${teamId}/applications/${applicationId}/reject`,
  );
  return data;
}
