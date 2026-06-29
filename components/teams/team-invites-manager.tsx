"use client";

import { FormEvent, useEffect, useState } from "react";
import { listPlayers, Player } from "@/lib/api/players";
import { TeamSport } from "@/lib/api/teams";
import {
  cancelTeamInvite,
  createTeamInvite,
  listTeamInvites,
  TeamInvite,
} from "@/lib/api/team-invites";
import { getApiErrorMessage } from "@/lib/api/get-error-message";
import { filterPositionsBySport } from "@/lib/players/positions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { PositionTags } from "@/components/ui/position-tags";

type TeamInvitesManagerProps = {
  teamId: number;
  teamSport: TeamSport;
  isOwner: boolean;
};

function formatDate(date: string) {
  const [year, month, day] = date.split("T")[0].split("-");
  if (!year || !month || !day) {
    return date;
  }

  return `${day}/${month}/${year}`;
}

function getInviteStatusLabel(status: TeamInvite["status"]) {
  const labels: Record<TeamInvite["status"], string> = {
    0: "Pendente",
    1: "Aceito",
    2: "Recusado",
    3: "Cancelado",
    Pending: "Pendente",
    Accepted: "Aceito",
    Rejected: "Recusado",
    Cancelled: "Cancelado",
  };

  return labels[status] ?? "Desconhecido";
}

function isPendingInvite(status: TeamInvite["status"]) {
  return status === 0 || status === "Pending";
}

function getPlayerPositionsForTeam(player: Player, teamSport: TeamSport) {
  return filterPositionsBySport(player.desiredPositions ?? [], teamSport);
}

export function TeamInvitesManager({
  teamId,
  teamSport,
  isOwner,
}: TeamInvitesManagerProps) {
  const [invites, setInvites] = useState<TeamInvite[]>([]);
  const [isLoading, setIsLoading] = useState(isOwner);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [playerSearch, setPlayerSearch] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [isSearchingPlayers, setIsSearchingPlayers] = useState(false);
  const [isSubmittingInvite, setIsSubmittingInvite] = useState(false);

  useEffect(() => {
    if (!isOwner) {
      return;
    }

    async function loadInvites() {
      setIsLoading(true);
      setError(null);

      try {
        const currentInvites = await listTeamInvites(teamId);
        setInvites(currentInvites);
      } catch (requestError) {
        setError(getApiErrorMessage(requestError));
      } finally {
        setIsLoading(false);
      }
    }

    loadInvites();
  }, [isOwner, teamId]);

  useEffect(() => {
    const search = playerSearch.trim();

    if (!isModalOpen || search.length < 2) {
      setPlayers([]);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      setIsSearchingPlayers(true);
      setFormError(null);

      try {
        const foundPlayers = await listPlayers({ search, sport: teamSport });
        setPlayers(foundPlayers);
      } catch (requestError) {
        setFormError(getApiErrorMessage(requestError));
      } finally {
        setIsSearchingPlayers(false);
      }
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [isModalOpen, playerSearch, teamSport]);

  function openInviteModal() {
    setPlayerSearch("");
    setPlayers([]);
    setSelectedPlayer(null);
    setFormError(null);
    setIsModalOpen(true);
  }

  async function handleCreateInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!selectedPlayer) {
      setFormError("Selecione um jogador para enviar o convite.");
      return;
    }

    setIsSubmittingInvite(true);

    try {
      const invite = await createTeamInvite(teamId, {
        playerId: selectedPlayer.id,
      });

      setInvites((currentInvites) => [invite, ...currentInvites]);
      setIsModalOpen(false);
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError));
    } finally {
      setIsSubmittingInvite(false);
    }
  }

  async function handleCancelInvite(inviteId: number) {
    setError(null);

    try {
      await cancelTeamInvite(teamId, inviteId);
      setInvites((currentInvites) =>
        currentInvites.filter((invite) => invite.id !== inviteId),
      );
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  }

  if (!isOwner) {
    return null;
  }

  return (
    <>
      <Card>
        <CardHeader className="sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Convites do time</CardTitle>
            <CardDescription>
              Envie convites para jogadores e acompanhe os pendentes.
            </CardDescription>
          </div>

          <Button type="button" size="sm" onClick={openInviteModal}>
            Enviar convite
          </Button>
        </CardHeader>

        <CardContent>
          {isLoading && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Carregando convites...
            </p>
          )}

          {!isLoading && error && (
            <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
              {error}
            </p>
          )}

          {!isLoading && !error && invites.length === 0 && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Nenhum convite enviado para este time.
            </p>
          )}

          {!isLoading && !error && invites.length > 0 && (
            <div className="grid gap-3">
              {invites.map((invite) => (
                <div
                  key={invite.id}
                  className="flex min-w-0 flex-col gap-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="break-words font-title font-semibold text-zinc-950 dark:text-zinc-50">
                        {invite.playerName}
                      </p>
                      <PositionTags
                        positions={invite.playerDesiredPositions ?? []}
                      />
                    </div>
                    <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                      Enviado por {invite.invitedByUserName} em{" "}
                      {formatDate(invite.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                      {getInviteStatusLabel(invite.status)}
                    </span>
                    {isPendingInvite(invite.status) && (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => handleCancelInvite(invite.id)}
                      >
                        Cancelar
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        title="Enviar convite"
        description="Busque pelo nome e selecione o jogador que receberá o convite."
        onClose={() => setIsModalOpen(false)}
      >
        {formError && (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
            {formError}
          </p>
        )}
        <form onSubmit={handleCreateInvite} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="playerSearch"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Buscar jogador
            </label>
            <input
              id="playerSearch"
              name="playerSearch"
              type="search"
              placeholder="Digite ao menos 2 letras"
              value={playerSearch}
              onChange={(event) => {
                setPlayerSearch(event.target.value);
                setSelectedPlayer(null);
              }}
              className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-foreground outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-500"
            />
          </div>

          <div className="min-h-20 rounded-2xl border border-zinc-200 p-2 dark:border-zinc-800">
            {playerSearch.trim().length < 2 && (
              <p className="px-2 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                Digite o nome do jogador para buscar.
              </p>
            )}

            {playerSearch.trim().length >= 2 && isSearchingPlayers && (
              <p className="px-2 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                Buscando jogadores...
              </p>
            )}

            {playerSearch.trim().length >= 2 &&
              !isSearchingPlayers &&
              players.length === 0 && (
                <p className="px-2 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                  Nenhum jogador encontrado.
                </p>
              )}

            {players.length > 0 && (
              <div className="grid gap-2">
                {players.map((player) => {
                  const positions = getPlayerPositionsForTeam(player, teamSport);
                  const isSelected = selectedPlayer?.id === player.id;

                  return (
                    <button
                      key={player.id}
                      type="button"
                      onClick={() => setSelectedPlayer(player)}
                      className={`rounded-xl px-3 py-3 text-left transition-colors ${
                        isSelected
                          ? "bg-foreground text-background"
                          : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-title text-sm font-semibold">
                          {player.name}
                        </span>
                        <PositionTags
                          positions={positions}
                          variant={isSelected ? "inverted" : "default"}
                        />
                      </div>
                      {player.heightCm && (
                        <span
                          className={`mt-2 block text-xs ${
                            isSelected
                              ? "text-background/70"
                              : "text-zinc-500 dark:text-zinc-400"
                          }`}
                        >
                          {player.heightCm} cm
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <Button
            type="submit"
            className="mt-2 w-full"
            isLoading={isSubmittingInvite}
            disabled={!selectedPlayer}
          >
            Enviar convite
          </Button>
        </form>
      </Modal>
    </>
  );
}
