import { isAxiosError } from "axios";

export function getApiErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data === "string" && data.trim()) {
      return data;
    }

    if (data && typeof data === "object") {
      const record = data as Record<string, unknown>;

      if (typeof record.message === "string") {
        return record.message;
      }

      if (typeof record.title === "string") {
        return record.title;
      }

      if (record.errors && typeof record.errors === "object") {
        const messages = Object.values(record.errors as Record<string, string[]>)
          .flat()
          .filter(Boolean);

        if (messages.length > 0) {
          return messages.join(" ");
        }
      }
    }

    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Ocorreu um erro inesperado. Tente novamente.";
}
