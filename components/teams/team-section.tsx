"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  createTeam,
  getCreateTeamEligibility,
  listTeams,
  Team,
  TeamSport,
} from "@/lib/api/teams";
import { getApiErrorMessage } from "@/lib/api/get-error-message";
import { getToken } from "@/lib/auth/token";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DynamicForm, FormField } from "@/components/ui/dynamic-form";
import { Modal } from "@/components/ui/modal";

const teamFields: FormField[] = [
  {
    name: "name",
    label: "Nome do time",
    type: "text",
    placeholder: "Patos FC",
    required: true,
    minLength: 2,
  },
  {
    name: "abbreviation",
    label: "Abreviação",
    type: "text",
    placeholder: "PFC",
    maxLength: 5,
  },
  {
    name: "sport",
    label: "Esporte",
    type: "select",
    required: true,
    options: [
      { label: "Futebol Society", value: "Society" },
      { label: "Basquete", value: "Basketball" },
    ],
  },
  {
    name: "description",
    label: "Descrição",
    type: "textarea",
    placeholder: "Time amador de society",
  },
  {
    name: "logoUrl",
    label: "URL do logo",
    type: "url",
    placeholder: "https://...",
  },
];

function getSportLabel(sport: TeamSport) {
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

export function TeamSection() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [canCreateTeam, setCanCreateTeam] = useState(false);
  const [createTeamBlockReason, setCreateTeamBlockReason] = useState<
    string | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  async function loadTeams() {
    setIsLoading(true);
    setError(null);

    try {
      const currentTeams = await listTeams();
      setTeams(currentTeams);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    async function loadPageData() {
      const token = getToken();
      setIsAuthenticated(Boolean(token));

      if (token) {
        try {
          const eligibility = await getCreateTeamEligibility();
          setCanCreateTeam(eligibility.canCreate);
          setCreateTeamBlockReason(eligibility.reason ?? null);
        } catch (requestError) {
          setError(getApiErrorMessage(requestError));
        }
      }

      await loadTeams();
    }

    loadPageData();
  }, []);

  async function handleCreateTeam(data: Record<string, string>) {
    setFormError(null);

    if (!canCreateTeam) {
      setFormError(
        createTeamBlockReason ?? "Você não pode criar um time no momento.",
      );
      return;
    }

    try {
      const createdTeam = await createTeam({
        name: data.name.trim(),
        abbreviation: data.abbreviation?.trim() || undefined,
        sport: data.sport as TeamSport,
        description: data.description?.trim() || undefined,
        logoUrl: data.logoUrl?.trim() || undefined,
      });

      setTeams((currentTeams) => [createdTeam, ...currentTeams]);
      setCanCreateTeam(false);
      setCreateTeamBlockReason("Você já possui um time e não pode criar outro.");
      setIsModalOpen(false);
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError));
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Times</CardTitle>
            <CardDescription>
              Crie times e acompanhe as equipes cadastradas na Pato League.
            </CardDescription>
          </div>

          {isAuthenticated && canCreateTeam ? (
            <Button type="button" size="sm" onClick={() => setIsModalOpen(true)}>
              Criar time
            </Button>
          ) : !isAuthenticated ? (
            <Link
              href="/auth"
              className="inline-flex h-9 items-center justify-center rounded-full bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
            >
              Fazer login
            </Link>
          ) : null}
        </CardHeader>

        <CardContent>
          {isAuthenticated && !canCreateTeam && createTeamBlockReason && (
            <p className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
              {createTeamBlockReason}
            </p>
          )}
          {isLoading && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Carregando times...
            </p>
          )}

          {!isLoading && error && (
            <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
              {error}
            </p>
          )}

          {!isLoading && !error && teams.length === 0 && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Nenhum time cadastrado ainda.
            </p>
          )}

          {!isLoading && !error && teams.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {teams.map((team) => (
                <Link
                  key={team.id}
                  href={`/teams/${team.id}`}
                  className="group rounded-2xl border border-zinc-200 p-4 transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-foreground font-title text-sm font-bold text-background">
                      {getTeamInitials(team)}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-title text-base font-semibold text-zinc-950 group-hover:underline dark:text-zinc-50">
                        {team.name}
                      </h3>
                      <p className="font-subtitle text-sm text-zinc-500 dark:text-zinc-400">
                        {getSportLabel(team.sport)} · Dono: {team.ownerName}
                      </p>
                    </div>
                  </div>

                  {team.description && (
                    <p className="mt-4 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {team.description}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        title="Criar time"
        description="Cadastre um time para participar das modalidades da Pato League."
        onClose={() => setIsModalOpen(false)}
      >
        {formError && (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
            {formError}
          </p>
        )}
        <DynamicForm
          fields={teamFields}
          submitLabel="Criar time"
          onSubmit={handleCreateTeam}
        />
      </Modal>
    </>
  );
}
