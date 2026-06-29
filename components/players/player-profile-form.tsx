"use client";

import { FormEvent, useState } from "react";
import { PlayerPayload } from "@/lib/api/players";
import { DesiredPosition } from "@/lib/players/positions";
import { Button } from "@/components/ui/button";
import { DesiredPositionsField } from "@/components/players/desired-positions-field";

type PlayerProfileFormProps = {
  initialValues?: {
    name: string;
    birthDate: string;
    heightCm: string;
    desiredPositions: DesiredPosition[];
  };
  submitLabel: string;
  onSubmit: (payload: PlayerPayload) => Promise<void>;
};

const inputClassName =
  "h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-foreground outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-500";

export function PlayerProfileForm({
  initialValues,
  submitLabel,
  onSubmit,
}: PlayerProfileFormProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [birthDate, setBirthDate] = useState(initialValues?.birthDate ?? "");
  const [heightCm, setHeightCm] = useState(initialValues?.heightCm ?? "");
  const [desiredPositions, setDesiredPositions] = useState<DesiredPosition[]>(
    initialValues?.desiredPositions ?? [],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Campo obrigatório";
    } else if (name.trim().length < 2) {
      newErrors.name = "Informe ao menos 2 caracteres";
    }

    if (desiredPositions.length === 0) {
      newErrors.desiredPositions = "Informe ao menos uma posição desejada";
    }

    if (heightCm) {
      const numericHeight = Number(heightCm);
      if (Number.isNaN(numericHeight)) {
        newErrors.heightCm = "Informe um número válido";
      } else if (numericHeight < 100 || numericHeight > 250) {
        newErrors.heightCm = "Informe um valor entre 100 e 250";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      await onSubmit({
        name: name.trim(),
        birthDate: birthDate || undefined,
        heightCm: heightCm ? Number(heightCm) : undefined,
        desiredPositions,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Nome
        </label>
        <input
          id="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setErrors((current) => ({ ...current, name: "" }));
          }}
          placeholder="João Silva"
          className={inputClassName}
          required
        />
        {errors.name && <span className="text-sm text-red-500">{errors.name}</span>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="birthDate"
          className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Data de nascimento
        </label>
        <input
          id="birthDate"
          type="date"
          value={birthDate}
          onChange={(event) => setBirthDate(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="heightCm"
          className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Altura em centímetros
        </label>
        <input
          id="heightCm"
          type="number"
          min={100}
          max={250}
          value={heightCm}
          onChange={(event) => {
            setHeightCm(event.target.value);
            setErrors((current) => ({ ...current, heightCm: "" }));
          }}
          placeholder="178"
          className={inputClassName}
        />
        {errors.heightCm && (
          <span className="text-sm text-red-500">{errors.heightCm}</span>
        )}
      </div>

      <DesiredPositionsField
        value={desiredPositions}
        onChange={(positions) => {
          setDesiredPositions(positions);
          setErrors((current) => ({ ...current, desiredPositions: "" }));
        }}
        error={errors.desiredPositions}
      />

      <Button type="submit" className="mt-2 w-full" isLoading={isLoading}>
        {submitLabel}
      </Button>
    </form>
  );
}
