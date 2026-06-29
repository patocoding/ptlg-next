"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, register } from "@/lib/api/auth";
import { getApiErrorMessage } from "@/lib/api/get-error-message";
import { DynamicForm, FormField } from "@/components/ui/dynamic-form";

const loginFields: FormField[] = [
  {
    name: "email",
    label: "E-mail",
    type: "email",
    placeholder: "seu@email.com",
    required: true,
  },
  {
    name: "password",
    label: "Senha",
    type: "password",
    placeholder: "••••••••",
    required: true,
  },
];

const registerFields: FormField[] = [
  {
    name: "fullName",
    label: "Nome completo",
    type: "text",
    placeholder: "João da Silva",
    required: true,
  },
  {
    name: "email",
    label: "E-mail",
    type: "email",
    placeholder: "seu@email.com",
    required: true,
  },
  {
    name: "password",
    label: "Senha",
    type: "password",
    placeholder: "••••••••",
    required: true,
  },
  {
    name: "confirmPassword",
    label: "Confirmar senha",
    type: "password",
    placeholder: "••••••••",
    required: true,
  },
  {
    name: "favoriteSport",
    label: "Esporte favorito",
    type: "select",
    required: true,
    options: [
      { label: "Futebol Society", value: "society" },
      { label: "Basquete", value: "basketball" },
    ],
  },
];

type Tab = "login" | "register";

export function AuthForm() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("login");
  const [formError, setFormError] = useState<string | null>(null);

  async function handleLogin(data: Record<string, string>) {
    setFormError(null);

    try {
      await login({
        email: data.email,
        password: data.password,
      });
      router.push("/");
    } catch (error) {
      setFormError(getApiErrorMessage(error));
    }
  }

  async function handleRegister(data: Record<string, string>) {
    setFormError(null);

    try {
      await register({
        email: data.email,
        password: data.password,
        name: data.fullName,
      });
      router.push("/");
    } catch (error) {
      setFormError(getApiErrorMessage(error));
    }
  }

  function handleTabChange(nextTab: Tab) {
    setTab(nextTab);
    setFormError(null);
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 flex rounded-full border border-zinc-200 p-1 dark:border-zinc-700">
        <button
          type="button"
          onClick={() => handleTabChange("login")}
          className={`flex-1 rounded-full py-2.5 text-sm font-medium transition-colors ${
            tab === "login"
              ? "bg-foreground text-background"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
        >
          Entrar
        </button>
        <button
          type="button"
          onClick={() => handleTabChange("register")}
          className={`flex-1 rounded-full py-2.5 text-sm font-medium transition-colors ${
            tab === "register"
              ? "bg-foreground text-background"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
        >
          Criar conta
        </button>
      </div>

      {formError && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
          {formError}
        </p>
      )}

      {tab === "login" ? (
        <DynamicForm
          fields={loginFields}
          submitLabel="Entrar"
          onSubmit={handleLogin}
        />
      ) : (
        <DynamicForm
          fields={registerFields}
          submitLabel="Criar conta"
          onSubmit={handleRegister}
        />
      )}
    </div>
  );
}
