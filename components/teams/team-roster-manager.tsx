"use client";

import { useState } from "react";
import {
  leaveTeam,
  removeTeamPlayer,
  TeamPlayer,
  TeamSport,
  updateTeamPlayer,
} from "@/lib/api/teams";
import { getApiErrorMessage } from "@/lib/api/get-error-message";
import { getPositionsForSport } from "@/lib/players/positions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";

type TeamRosterManagerProps = {
  teamId: number;
  teamSport: TeamSport;
  players: TeamPlayer[];
  isOwner: boolean;
  currentPlayerId: number | null;
  onPlayerUpdated: (player: TeamPlayer) => void;
  onRosterChanged: () => Promise<void>;
};

const inputClassName =
  "h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-foreground outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-500";

export function TeamRosterManager({
  teamId,
  teamSport,
  players,
  isOwner,
  currentPlayerId,
  onPlayerUpdated,
  onRosterChanged,
}: TeamRosterManagerProps) {
  const [editingPlayer, setEditingPlayer] = useState<TeamPlayer | null>(null);
  const [jerseyNumber, setJerseyNumber] = useState("");
  const [position, setPosition] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [removingPlayerId, setRemovingPlayerId] = useState<number | null>(null);

  const suggestions = getPositionsForSport(teamSport);

  const isCurrentPlayerOnTeam =
    currentPlayerId !== null &&
    players.some(
      (player) => player.playerId === currentPlayerId && player.isActive,
    );

  const canLeaveTeam = !isOwner && isCurrentPlayerOnTeam;

  function openEditModal(player: TeamPlayer) {
    setEditingPlayer(player);
    setJerseyNumber(
      player.jerseyNumber !== null ? String(player.jerseyNumber) : "",
    );
    setPosition(player.position ?? "");
    setFormError(null);
  }

  async function handleSubmit() {
    if (!editingPlayer) {
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      const updatedPlayer = await updateTeamPlayer(teamId, editingPlayer.playerId, {
        jerseyNumber: jerseyNumber ? Number(jerseyNumber) : undefined,
        position,
      });

      onPlayerUpdated(updatedPlayer);
      setEditingPlayer(null);
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLeaveTeam() {
    setActionError(null);
    setIsLeaving(true);

    try {
      await leaveTeam(teamId);
      await onRosterChanged();
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    } finally {
      setIsLeaving(false);
    }
  }

  async function handleRemovePlayer(playerId: number) {
    setActionError(null);
    setRemovingPlayerId(playerId);

    try {
      await removeTeamPlayer(teamId, playerId);
      await onRosterChanged();
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    } finally {
      setRemovingPlayerId(null);
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Jogadores do time</CardTitle>
            <CardDescription>
              Integrantes cadastrados no time e suas funções.
            </CardDescription>
          </div>

          {canLeaveTeam && (
            <Button
              type="button"
              size="sm"
              variant="primary"
              isLoading={isLeaving}
              onClick={handleLeaveTeam}
            >
              Sair do time
            </Button>
          )}
        </CardHeader>

        <CardContent>
          {actionError && (
            <p className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
              {actionError}
            </p>
          )}

          {players.length === 0 ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Nenhum jogador vinculado a este time ainda.
            </p>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <div className="grid grid-cols-1 divide-y divide-zinc-200 dark:divide-zinc-800">
                {players.map((player) => (
                  <div
                    key={player.playerId}
                    className="flex min-w-0 flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="break-words font-title font-semibold text-zinc-950 dark:text-zinc-50">
                        {player.playerName}
                      </p>
                      <p className="break-words text-sm text-zinc-500 dark:text-zinc-400">
                        {player.position || "Posição não informada"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm text-zinc-600 dark:text-zinc-400">
                        Camisa {player.jerseyNumber ?? "-"}
                      </span>
                      <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                        {player.isCaptain
                          ? "Capitão"
                          : player.isActive
                            ? "Ativo"
                            : "Inativo"}
                      </span>
                      {isOwner && (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => openEditModal(player)}
                          >
                            Editar
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            isLoading={removingPlayerId === player.playerId}
                            onClick={() => handleRemovePlayer(player.playerId)}
                          >
                            Remover
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={Boolean(editingPlayer)}
        title="Editar jogador"
        description={`Atualize número e posição de ${editingPlayer?.playerName ?? "jogador"} no time.`}
        onClose={() => setEditingPlayer(null)}
      >
        {formError && (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
            {formError}
          </p>
        )}

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="jerseyNumber"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Número da camisa
            </label>
            <input
              id="jerseyNumber"
              type="number"
              min={0}
              value={jerseyNumber}
              onChange={(event) => setJerseyNumber(event.target.value)}
              placeholder="10"
              className={inputClassName}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="position"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Posição no time
            </label>
            <input
              id="position"
              list="team-position-suggestions"
              value={position}
              onChange={(event) => setPosition(event.target.value)}
              placeholder="Atacante"
              className={inputClassName}
            />
            <datalist id="team-position-suggestions">
              {suggestions.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Deixe em branco para remover a posição do jogador no time.
            </p>
          </div>

          <Button
            type="button"
            className="w-full"
            isLoading={isSubmitting}
            onClick={handleSubmit}
          >
            Salvar alterações
          </Button>
        </div>
      </Modal>
    </>
  );
}
