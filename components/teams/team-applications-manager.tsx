"use client";

import { useEffect, useState } from "react";
import {
  acceptTeamApplication,
  listTeamApplications,
  rejectTeamApplication,
  TeamApplication,
} from "@/lib/api/team-applications";
import { getApiErrorMessage } from "@/lib/api/get-error-message";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PositionTags } from "@/components/ui/position-tags";

type TeamApplicationsManagerProps = {
  teamId: number;
  isOwner: boolean;
  onApplicationAccepted: () => Promise<void>;
};

function formatDate(date: string) {
  const [year, month, day] = date.split("T")[0].split("-");
  if (!year || !month || !day) {
    return date;
  }

  return `${day}/${month}/${year}`;
}

export function TeamApplicationsManager({
  teamId,
  isOwner,
  onApplicationAccepted,
}: TeamApplicationsManagerProps) {
  const [applications, setApplications] = useState<TeamApplication[]>([]);
  const [isLoading, setIsLoading] = useState(isOwner);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOwner) {
      return;
    }

    async function loadApplications() {
      setIsLoading(true);
      setError(null);

      try {
        const currentApplications = await listTeamApplications(
          teamId,
          "Pending",
        );
        setApplications(currentApplications);
      } catch (requestError) {
        setError(getApiErrorMessage(requestError));
      } finally {
        setIsLoading(false);
      }
    }

    loadApplications();
  }, [isOwner, teamId]);

  async function handleAccept(applicationId: number) {
    setActionError(null);

    try {
      await acceptTeamApplication(teamId, applicationId);
      setApplications((currentApplications) =>
        currentApplications.filter(
          (application) => application.id !== applicationId,
        ),
      );
      await onApplicationAccepted();
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    }
  }

  async function handleReject(applicationId: number) {
    setActionError(null);

    try {
      await rejectTeamApplication(teamId, applicationId);
      setApplications((currentApplications) =>
        currentApplications.filter(
          (application) => application.id !== applicationId,
        ),
      );
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    }
  }

  if (!isOwner) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle>Candidaturas</CardTitle>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              {applications.length} pendente{applications.length === 1 ? "" : "s"}
            </span>
          </div>
          <CardDescription>
            Avalie jogadores que querem entrar no seu time.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Carregando candidaturas...
          </p>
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

        {!isLoading && !error && applications.length === 0 && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Nenhuma candidatura pendente para este time.
          </p>
        )}

        {!isLoading && !error && applications.length > 0 && (
          <div className="grid gap-3">
            {applications.map((application) => (
              <div
                key={application.id}
                className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="break-words font-title font-semibold text-zinc-950 dark:text-zinc-50">
                        {application.playerName}
                      </p>
                      <PositionTags
                        positions={application.playerDesiredPositions ?? []}
                      />
                    </div>
                    <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                      Enviada em {formatDate(application.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleAccept(application.id)}
                    >
                      Aceitar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => handleReject(application.id)}
                    >
                      Recusar
                    </Button>
                  </div>
                </div>

                <p className="mt-4 break-words rounded-2xl bg-zinc-50 p-4 text-sm leading-6 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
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
