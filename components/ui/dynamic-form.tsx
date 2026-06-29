"use client";

import { FormEvent, useState } from "react";
import { Button } from "./button";

export type FieldType =
  | "text"
  | "email"
  | "password"
  | "select"
  | "date"
  | "number"
  | "url"
  | "textarea";

export type FormField = {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  options?: { label: string; value: string }[];
};

type DynamicFormProps = {
  fields: FormField[];
  submitLabel: string;
  onSubmit: (data: Record<string, string>) => void | Promise<void>;
};

const inputClassName =
  "h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-foreground outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-500";

export function DynamicForm({
  fields,
  submitLabel,
  onSubmit,
}: DynamicFormProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  function handleChange(name: string, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    for (const field of fields) {
      const value = values[field.name]?.trim() ?? "";

      if (field.required && !value) {
        newErrors[field.name] = "Campo obrigatório";
        continue;
      }

      if (field.minLength && value && value.length < field.minLength) {
        newErrors[field.name] = `Informe ao menos ${field.minLength} caracteres`;
      }

      if (field.maxLength && value && value.length > field.maxLength) {
        newErrors[field.name] = `Informe no máximo ${field.maxLength} caracteres`;
      }

      if (field.type === "number" && value) {
        const numericValue = Number(value);

        if (Number.isNaN(numericValue)) {
          newErrors[field.name] = "Informe um número válido";
        } else if (field.min !== undefined && numericValue < field.min) {
          newErrors[field.name] = `Valor mínimo: ${field.min}`;
        } else if (field.max !== undefined && numericValue > field.max) {
          newErrors[field.name] = `Valor máximo: ${field.max}`;
        }
      }
    }

    if (
      values.password &&
      values.confirmPassword &&
      values.password !== values.confirmPassword
    ) {
      newErrors.confirmPassword = "As senhas não coincidem";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    try {
      await onSubmit(values);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      {fields.map((field) => (
        <div key={field.name} className="flex flex-col gap-1.5">
          <label
            htmlFor={field.name}
            className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            {field.label}
          </label>

          {field.type === "select" ? (
            <select
              id={field.name}
              name={field.name}
              value={values[field.name] ?? ""}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className={inputClassName}
              required={field.required}
            >
              <option value="">Selecione...</option>
              {field.options?.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : field.type === "textarea" ? (
            <textarea
              id={field.name}
              name={field.name}
              placeholder={field.placeholder}
              minLength={field.minLength}
              maxLength={field.maxLength}
              value={values[field.name] ?? ""}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className={`${inputClassName} min-h-28 resize-y py-3`}
              required={field.required}
            />
          ) : (
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              placeholder={field.placeholder}
              min={field.min}
              max={field.max}
              minLength={field.minLength}
              maxLength={field.maxLength}
              value={values[field.name] ?? ""}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className={inputClassName}
              required={field.required}
            />
          )}

          {errors[field.name] && (
            <span className="text-sm text-red-500">{errors[field.name]}</span>
          )}
        </div>
      ))}

      <Button type="submit" className="mt-2 w-full" isLoading={isLoading}>
        {submitLabel}
      </Button>
    </form>
  );
}
