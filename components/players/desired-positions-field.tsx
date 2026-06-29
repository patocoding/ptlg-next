"use client";

import { useState } from "react";
import { TeamSport } from "@/lib/api/teams";
import {
  DesiredPosition,
  getPositionsForSport,
  getSportLabel,
} from "@/lib/players/positions";
import { Button } from "@/components/ui/button";

type DesiredPositionsFieldProps = {
  value: DesiredPosition[];
  onChange: (positions: DesiredPosition[]) => void;
  error?: string;
};

const inputClassName =
  "h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-foreground outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-500";

export function DesiredPositionsField({
  value,
  onChange,
  error,
}: DesiredPositionsFieldProps) {
  const [sport, setSport] = useState<TeamSport>("Society");
  const [position, setPosition] = useState("");

  function handleAddPosition() {
    const trimmedPosition = position.trim();

    if (!trimmedPosition) {
      return;
    }

    const alreadyExists = value.some(
      (item) => item.sport === sport && item.position === trimmedPosition,
    );

    if (alreadyExists) {
      return;
    }

    onChange([...value, { sport, position: trimmedPosition }]);
    setPosition("");
  }

  function handleRemovePosition(itemToRemove: DesiredPosition) {
    onChange(
      value.filter(
        (item) =>
          !(
            item.sport === itemToRemove.sport &&
            item.position === itemToRemove.position
          ),
      ),
    );
  }

  const suggestions = getPositionsForSport(sport);

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Posições desejadas
        </label>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Informe ao menos uma posição por esporte.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <select
          value={sport}
          onChange={(event) => setSport(event.target.value as TeamSport)}
          className={inputClassName}
        >
          <option value="Society">{getSportLabel("Society")}</option>
          <option value="Basketball">{getSportLabel("Basketball")}</option>
        </select>

        <input
          list={`positions-${sport}`}
          value={position}
          onChange={(event) => setPosition(event.target.value)}
          placeholder="Ex.: Atacante"
          maxLength={50}
          className={inputClassName}
        />
        <datalist id={`positions-${sport}`}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>

        <Button type="button" variant="secondary" onClick={handleAddPosition}>
          Adicionar
        </Button>
      </div>

      {value.length > 0 ? (
        <div className="grid gap-2">
          {value.map((item) => (
            <div
              key={`${item.sport}-${item.position}`}
              className="flex items-center justify-between rounded-xl border border-zinc-200 px-3 py-2 dark:border-zinc-800"
            >
              <div>
                <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
                  {item.position}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {getSportLabel(item.sport)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemovePosition(item)}
                className="text-sm font-medium text-red-600 dark:text-red-400"
              >
                Remover
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Nenhuma posição adicionada.
        </p>
      )}

      {error && <span className="text-sm text-red-500">{error}</span>}
    </div>
  );
}
