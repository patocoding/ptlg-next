"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getMyPlayer } from "@/lib/api/players";
import { getTeam, getTeamPlayers, Team, TeamPlayer } from "@/lib/api/teams";
import { getApiErrorMessage } from "@/lib/api/get-error-message";
import { getStoredUser } from "@/lib/auth/token";
import { ContentWrapper } from "@/components/layout/content-wrapper";
import { TeamApplicationAction } from "@/components/teams/team-application-action";
import { TeamApplicationsManager } from "@/components/teams/team-applications-manager";
import { TeamInvitesManager } from "@/components/teams/team-invites-manager";
import { TeamRosterManager } from "@/components/teams/team-roster-manager";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type TeamDetailsProps = {
  teamId: number;
};

function getSportLabel(sport: Team["sport"]) {
  return sport === "Society" ? "Futebol Society" : "Basquete";
}

function getTeamInitials(team: Team) {
  if (team.abbreviation) {
    return team.abbreviation.slice(0, 2).toUpperCase();
  }

  return team.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(date: string) {
  const [year, month, day] = date.split("T")[0].split("-");
  if (!year || !month || !day) {
    return date;
  }

  return `${day}/${month}/${year}`;
}

export function TeamDetails({ teamId }: TeamDetailsProps) {
  const [team, setTeam] = useState<Team | null>(null);
  const [players, setPlayers] = useState<TeamPlayer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [currentPlayerId, setCurrentPlayerId] = useState<number | null>(null);

  useEffect(() => {
    async function loadTeamDetails() {
      setCurrentUserId(getStoredUser()?.id ?? null);

      try {
        const playerPromise = getMyPlayer().catch((requestError) => {
          if (isAxiosError(requestError) && requestError.response?.status === 404) {
            return null;
          }
          throw requestError;
        });

        const [currentTeam, currentPlayers, currentPlayer] = await Promise.all([
          getTeam(teamId),
          getTeamPlayers(teamId),
          playerPromise,
        ]);

        setTeam(currentTeam);
        setPlayers(currentPlayers);
        setCurrentPlayerId(currentPlayer?.id ?? null);
      } catch (requestError) {
        setError(getApiErrorMessage(requestError));
      } finally {
        setIsLoading(false);
      }
    }

    loadTeamDetails();
  }, [teamId]);

  async function refreshPlayers() {
    const currentPlayers = await getTeamPlayers(teamId);
    setPlayers(currentPlayers);
  }

  if (isLoading) {
    return (
      <ContentWrapper title="Detalhes do time" subtitle="Carregando informações...">
        <Card>
          <CardContent>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Buscando dados do time.
            </p>
          </CardContent>
        </Card>
      </ContentWrapper>
    );
  }

  if (error || !team) {
    return (
      <ContentWrapper title="Detalhes do time" subtitle="Não foi possível carregar o time.">
        <Card>
          <CardContent>
            <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
              {error ?? "Time não encontrado."}
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 px-4 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              Voltar para o início
            </Link>
          </CardContent>
        </Card>
      </ContentWrapper>
    );
  }

  return (
    <ContentWrapper
      title={team.name}
      subtitle={`${getSportLabel(team.sport)} · Dono: ${team.ownerName}`}
      actions={
        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 px-4 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900"
        >
          Voltar
        </Link>
      }
      contentClassName="space-y-6"
    >
      <Card>
        <CardHeader className="sm:flex-row sm:items-start sm:gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-foreground font-title text-xl font-bold text-background">
            {getTeamInitials(team)}
          </span>
          <div className="min-w-0">
            <CardTitle>Informações do time</CardTitle>
            <CardDescription>
              Criado em {formatDate(team.createdAt)} · Atualizado em{" "}
              {formatDate(team.updatedAt)}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <dl className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Nome
              </dt>
              <dd className="mt-1 break-words font-title text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                {team.name}
              </dd>
            </div>
            <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Abreviação
              </dt>
              <dd className="mt-1 break-words font-title text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                {team.abbreviation || "Não informado"}
              </dd>
            </div>
            <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Esporte
              </dt>
              <dd className="mt-1 break-words font-title text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                {getSportLabel(team.sport)}
              </dd>
            </div>
            <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Dono
              </dt>
              <dd className="mt-1 break-words font-title text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                {team.ownerName}
              </dd>
            </div>
          </dl>

          {team.description && (
            <p className="mt-6 break-words rounded-2xl bg-zinc-50 p-4 text-sm leading-6 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
              {team.description}
            </p>
          )}

          {team.logoUrl && (
            <a
              href={team.logoUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex max-w-full break-all text-sm font-medium text-zinc-950 underline underline-offset-4 dark:text-zinc-50"
            >
              Ver logo do time
            </a>
          )}
        </CardContent>
      </Card>

      <TeamApplicationAction
        team={team}
        players={players}
        isOwner={currentUserId === team.ownerUserId}
      />

      <TeamRosterManager
        teamId={team.id}
        teamSport={team.sport}
        players={players}
        isOwner={currentUserId === team.ownerUserId}
        currentPlayerId={currentPlayerId}
        onPlayerUpdated={(updatedPlayer) => {
          setPlayers((currentPlayers) =>
            currentPlayers.map((player) =>
              player.playerId === updatedPlayer.playerId
                ? updatedPlayer
                : player,
            ),
          );
        }}
        onRosterChanged={refreshPlayers}
      />

      <TeamApplicationsManager
        teamId={team.id}
        isOwner={currentUserId === team.ownerUserId}
        onApplicationAccepted={refreshPlayers}
      />

      <TeamInvitesManager
        teamId={team.id}
        teamSport={team.sport}
        isOwner={currentUserId === team.ownerUserId}
      />
    </ContentWrapper>
  );
}
