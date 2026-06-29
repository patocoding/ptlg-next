"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getMyPlayer, Player } from "@/lib/api/players";
import { getApiErrorMessage } from "@/lib/api/get-error-message";
import { getToken } from "@/lib/auth/token";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PositionTags } from "@/components/ui/position-tags";

function formatDate(date: string | null) {
  if (!date) {
    return "Não informado";
  }

  const [year, month, day] = date.split("T")[0].split("-");
  if (!year || !month || !day) {
    return date;
  }

  return `${day}/${month}/${year}`;
}

export function PlayerProfile() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    async function loadPlayer() {
      const token = getToken();
      setIsAuthenticated(Boolean(token));

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const currentPlayer = await getMyPlayer();
        setPlayer(currentPlayer);
      } catch (requestError) {
        if (isAxiosError(requestError) && requestError.response?.status === 404) {
          setPlayer(null);
          return;
        }

        setError(getApiErrorMessage(requestError));
      } finally {
        setIsLoading(false);
      }
    }

    loadPlayer();
  }, []);

  return (
    <Card>
      <CardHeader className="sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Meu perfil de jogador</CardTitle>
          <CardDescription>
            Acompanhe seu perfil e posições desejadas na Pato League.
          </CardDescription>
        </div>

        {isAuthenticated && (
          <Link
            href="/profile"
            className="inline-flex h-9 items-center justify-center rounded-full bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
          >
            {player ? "Ver perfil" : "Criar perfil"}
          </Link>
        )}
      </CardHeader>

      <CardContent>
        {isLoading && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Carregando perfil...
          </p>
        )}

        {!isLoading && !isAuthenticated && (
          <div className="flex flex-col gap-4 rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Faça login para criar seu perfil de jogador.
            </p>
            <Link
              href="/auth"
              className="inline-flex h-12 w-fit items-center justify-center rounded-full bg-foreground px-5 text-base font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
            >
              Fazer login
            </Link>
          </div>
        )}

        {!isLoading && error && (
          <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
            {error}
          </p>
        )}

        {!isLoading && isAuthenticated && !error && !player && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Você ainda não criou seu perfil de jogador.
          </p>
        )}

        {player && (
          <div className="space-y-4">
            <dl className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
                <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Nome
                </dt>
                <dd className="mt-1 font-title text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                  {player.name}
                </dd>
              </div>
              <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
                <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Nascimento
                </dt>
                <dd className="mt-1 font-title text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                  {formatDate(player.birthDate)}
                </dd>
              </div>
              <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
                <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Altura
                </dt>
                <dd className="mt-1 font-title text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                  {player.heightCm ? `${player.heightCm} cm` : "Não informado"}
                </dd>
              </div>
            </dl>

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
                Posições desejadas
              </p>
              <PositionTags positions={player.desiredPositions ?? []} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
