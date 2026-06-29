"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  acceptTeamInvite,
  listReceivedTeamInvites,
  rejectTeamInvite,
  TeamInvite,
} from "@/lib/api/team-invites";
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

function formatDate(date: string) {
  const [year, month, day] = date.split("T")[0].split("-");
  if (!year || !month || !day) {
    return date;
  }

  return `${day}/${month}/${year}`;
}

export function ReceivedTeamInvites() {
  const [invites, setInvites] = useState<TeamInvite[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    async function loadReceivedInvites() {
      const token = getToken();
      setIsAuthenticated(Boolean(token));

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const currentInvites = await listReceivedTeamInvites();
        setInvites(currentInvites);
      } catch (requestError) {
        setError(getApiErrorMessage(requestError));
      } finally {
        setIsLoading(false);
      }
    }

    loadReceivedInvites();
  }, []);

  async function handleAccept(inviteId: number) {
    setActionError(null);

    try {
      await acceptTeamInvite(inviteId);
      setInvites((currentInvites) =>
        currentInvites.filter((invite) => invite.id !== inviteId),
      );
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    }
  }

  async function handleReject(inviteId: number) {
    setActionError(null);

    try {
      await rejectTeamInvite(inviteId);
      setInvites((currentInvites) =>
        currentInvites.filter((invite) => invite.id !== inviteId),
      );
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Convites recebidos</CardTitle>
        <CardDescription>
          Aceite ou recuse convites pendentes para entrar em times.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {isLoading && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Carregando convites...
          </p>
        )}

        {!isLoading && !isAuthenticated && (
          <div className="flex flex-col gap-4 rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Faça login para ver seus convites recebidos.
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

        {!isLoading && isAuthenticated && !error && invites.length === 0 && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Você não tem convites pendentes.
          </p>
        )}

        {!isLoading && isAuthenticated && !error && invites.length > 0 && (
          <div className="grid gap-3">
            {invites.map((invite) => (
              <div
                key={invite.id}
                className="flex flex-col gap-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-title font-semibold text-zinc-950 dark:text-zinc-50">
                    {invite.teamName}
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Convite enviado por {invite.invitedByUserName} em{" "}
                    {formatDate(invite.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleAccept(invite.id)}
                  >
                    Aceitar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => handleReject(invite.id)}
                  >
                    Recusar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
