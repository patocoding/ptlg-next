"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  createPlayer,
  getMyPlayer,
  Player,
  updateMyPlayer,
} from "@/lib/api/players";
import { getApiErrorMessage } from "@/lib/api/get-error-message";
import { getToken } from "@/lib/auth/token";
import {
  filterPositionsBySport,
  getSportLabel,
} from "@/lib/players/positions";
import { ContentWrapper } from "@/components/layout/content-wrapper";
import { PlayerProfileForm } from "@/components/players/player-profile-form";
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

function getInitialFormValues(player: Player) {
  return {
    name: player.name,
    birthDate: player.birthDate?.split("T")[0] ?? "",
    heightCm: player.heightCm ? String(player.heightCm) : "",
    desiredPositions: player.desiredPositions,
  };
}

export function PlayerProfilePage() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateMode, setIsCreateMode] = useState(false);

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

  function openCreateModal() {
    setIsCreateMode(true);
    setFormError(null);
    setIsModalOpen(true);
  }

  function openEditModal() {
    setIsCreateMode(false);
    setFormError(null);
    setIsModalOpen(true);
  }

  async function handleSubmit(payload: Parameters<typeof createPlayer>[0]) {
    setFormError(null);

    try {
      const savedPlayer = player
        ? await updateMyPlayer(payload)
        : await createPlayer(payload);

      setPlayer(savedPlayer);
      setIsModalOpen(false);
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError));
    }
  }

  if (isLoading) {
    return (
      <ContentWrapper title="Meu perfil" subtitle="Carregando informações...">
        <Card>
          <CardContent>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Buscando seu perfil de jogador.
            </p>
          </CardContent>
        </Card>
      </ContentWrapper>
    );
  }

  if (!isAuthenticated) {
    return (
      <ContentWrapper
        title="Meu perfil"
        subtitle="Faça login para acessar seu perfil de jogador."
      >
        <Card>
          <CardContent>
            <Link
              href="/auth"
              className="inline-flex h-12 items-center justify-center rounded-full bg-foreground px-5 text-base font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
            >
              Fazer login
            </Link>
          </CardContent>
        </Card>
      </ContentWrapper>
    );
  }

  return (
    <ContentWrapper
      title="Meu perfil"
      subtitle="Visualize e atualize suas informações como jogador."
      actions={
        player ? (
          <Button type="button" size="sm" onClick={openEditModal}>
            Editar perfil
          </Button>
        ) : (
          <Button type="button" size="sm" onClick={openCreateModal}>
            Criar perfil
          </Button>
        )
      }
    >
      {error && (
        <p className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
          {error}
        </p>
      )}

      {!player && !error && (
        <Card>
          <CardHeader>
            <CardTitle>Perfil não criado</CardTitle>
            <CardDescription>
              Crie seu perfil para participar de times e receber convites.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button type="button" onClick={openCreateModal}>
              Criar perfil de jogador
            </Button>
          </CardContent>
        </Card>
      )}

      {player && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações pessoais</CardTitle>
              <CardDescription>
                Atualizado em {formatDate(player.updatedAt)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 md:grid-cols-3">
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Posições desejadas</CardTitle>
              <CardDescription>
                Posições em que você prefere jogar em cada modalidade.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {(["Society", "Basketball"] as const).map((sport) => {
                const positions = filterPositionsBySport(
                  player.desiredPositions,
                  sport,
                );

                return (
                  <div key={sport}>
                    <h3 className="font-title text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {getSportLabel(sport)}
                    </h3>
                    {positions.length > 0 ? (
                      <PositionTags positions={positions} className="mt-3" />
                    ) : (
                      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                        Nenhuma posição informada.
                      </p>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        title={isCreateMode ? "Criar perfil de jogador" : "Editar perfil"}
        description="Informe seus dados e as posições em que deseja jogar."
        onClose={() => setIsModalOpen(false)}
      >
        {formError && (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
            {formError}
          </p>
        )}
        <PlayerProfileForm
          key={isCreateMode ? "create" : player?.updatedAt}
          initialValues={player ? getInitialFormValues(player) : undefined}
          submitLabel={isCreateMode ? "Criar perfil" : "Salvar alterações"}
          onSubmit={handleSubmit}
        />
      </Modal>
    </ContentWrapper>
  );
}
