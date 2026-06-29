"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { createTeamApplication } from "@/lib/api/team-applications";
import type { Team, TeamPlayer } from "@/lib/api/teams";
import { getApiErrorMessage } from "@/lib/api/get-error-message";
import { getMyPlayer, Player } from "@/lib/api/players";
import { getToken } from "@/lib/auth/token";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";

type TeamApplicationActionProps = {
  team: Team;
  players: TeamPlayer[];
  isOwner: boolean;
};

export function TeamApplicationAction({
  team,
  players,
  isOwner,
}: TeamApplicationActionProps) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadPlayer() {
      const token = getToken();
      setIsAuthenticated(Boolean(token));

      if (!token || isOwner) {
        setIsLoading(false);
        return;
      }

      try {
        const currentPlayer = await getMyPlayer();
        setPlayer(currentPlayer);
      } catch {
        setPlayer(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadPlayer();
  }, [isOwner]);

  const isAlreadyOnTeam = useMemo(() => {
    if (!player) {
      return false;
    }

    return players.some(
      (teamPlayer) =>
        teamPlayer.playerId === player.id && teamPlayer.isActive,
    );
  }, [player, players]);

  if (isOwner) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const trimmedMessage = message.trim();

    if (trimmedMessage.length < 1 || trimmedMessage.length > 500) {
      setError("A mensagem deve ter entre 1 e 500 caracteres.");
      return;
    }

    setIsSubmitting(true);

    try {
      await createTeamApplication(team.id, { message: trimmedMessage });
      setSuccessMessage("Candidatura enviada com sucesso.");
      setMessage("");
      setIsModalOpen(false);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Candidatura</CardTitle>
            <CardDescription>
              Envie uma mensagem para tentar entrar no time {team.name}.
            </CardDescription>
          </div>

          {!isLoading && isAuthenticated && player && !isAlreadyOnTeam && (
            <Button type="button" size="sm" onClick={() => setIsModalOpen(true)}>
              Candidatar-se
            </Button>
          )}
        </CardHeader>

        <CardContent>
          {isLoading && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Verificando elegibilidade...
            </p>
          )}

          {!isLoading && !isAuthenticated && (
            <div className="flex flex-col gap-4 rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Faça login para se candidatar a este time.
              </p>
              <Link
                href="/auth"
                className="inline-flex h-10 w-fit items-center justify-center rounded-full bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
              >
                Fazer login
              </Link>
            </div>
          )}

          {!isLoading && isAuthenticated && !player && (
            <div className="flex flex-col gap-4 rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Crie seu perfil de jogador antes de enviar candidaturas.
              </p>
              <Link
                href="/profile"
                className="inline-flex h-10 w-fit items-center justify-center rounded-full bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
              >
                Criar perfil
              </Link>
            </div>
          )}

          {!isLoading && isAlreadyOnTeam && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Você já faz parte deste time.
            </p>
          )}

          {successMessage && (
            <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
              {successMessage}
            </p>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        title="Enviar candidatura"
        description={`Conte ao dono do ${team.name} por que você quer entrar no time.`}
        onClose={() => setIsModalOpen(false)}
      >
        {error && (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="applicationMessage"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Mensagem
            </label>
            <textarea
              id="applicationMessage"
              value={message}
              maxLength={500}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Jogo de society há 5 anos, disponível aos finais de semana."
              className="min-h-32 w-full resize-y rounded-xl border border-zinc-200 bg-white px-4 py-3 text-foreground outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-500"
              required
            />
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {message.length}/500 caracteres
            </span>
          </div>

          <Button
            type="submit"
            className="w-full"
            isLoading={isSubmitting}
          >
            Enviar candidatura
          </Button>
        </form>
      </Modal>
    </>
  );
}
