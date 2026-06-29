"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  cancelTeamApplication,
  listSentTeamApplications,
  TeamApplication,
  TeamApplicationStatus,
} from "@/lib/api/team-applications";
import { getApiErrorMessage } from "@/lib/api/get-error-message";
import { getToken } from "@/lib/auth/token";
import { getSportLabel } from "@/lib/players/positions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PositionTags } from "@/components/ui/position-tags";

const statusLabels: Record<TeamApplicationStatus, string> = {
  Pending: "Pendente",
  Accepted: "Aceita",
  Rejected: "Recusada",
  Cancelled: "Cancelada",
};

function formatDate(date: string) {
  const [year, month, day] = date.split("T")[0].split("-");
  if (!year || !month || !day) {
    return date;
  }

  return `${day}/${month}/${year}`;
}

export function SentTeamApplications() {
  const [applications, setApplications] = useState<TeamApplication[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    async function loadApplications() {
      const token = getToken();
      setIsAuthenticated(Boolean(token));

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const currentApplications = await listSentTeamApplications();
        setApplications(currentApplications);
      } catch (requestError) {
        setError(getApiErrorMessage(requestError));
      } finally {
        setIsLoading(false);
      }
    }

    loadApplications();
  }, []);

  async function handleCancel(applicationId: number) {
    setActionError(null);

    try {
      await cancelTeamApplication(applicationId);
      setApplications((currentApplications) =>
        currentApplications.map((application) =>
          application.id === applicationId
            ? { ...application, status: "Cancelled" }
            : application,
        ),
      );
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Minhas candidaturas</CardTitle>
        <CardDescription>
          Acompanhe as candidaturas enviadas para entrar em times.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {isLoading && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Carregando candidaturas...
          </p>
        )}

        {!isLoading && !isAuthenticated && (
          <div className="flex flex-col gap-4 rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Faça login para ver suas candidaturas.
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

        {!isLoading && actionError && (
          <p className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
            {actionError}
          </p>
        )}

        {!isLoading &&
          isAuthenticated &&
          !error &&
          applications.length === 0 && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Você ainda não enviou candidaturas.
            </p>
          )}

        {!isLoading &&
          isAuthenticated &&
          !error &&
          applications.length > 0 && (
            <div className="grid gap-3">
              {applications.map((application) => (
                <div
                  key={application.id}
                  className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/teams/${application.teamId}`}
                          className="font-title font-semibold text-zinc-950 underline-offset-4 hover:underline dark:text-zinc-50"
                        >
                          {application.teamName}
                        </Link>
                        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                          {statusLabels[application.status]}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                        {getSportLabel(application.teamSport)} · Enviada em{" "}
                        {formatDate(application.createdAt)}
                      </p>
                      <PositionTags
                        positions={application.playerDesiredPositions ?? []}
                        className="mt-3"
                      />
                    </div>

                    {application.status === "Pending" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => handleCancel(application.id)}
                      >
                        Cancelar
                      </Button>
                    )}
                  </div>

                  <p className="mt-4 rounded-2xl bg-zinc-50 p-4 text-sm leading-6 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                    {application.message}
                  </p>
                </div>
              ))}
            </div>
          )}
      </CardContent>
    </Card>
  );
}
