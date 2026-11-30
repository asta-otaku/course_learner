import { AxiosError } from "axios";

function messageFromAxiosData(data: unknown): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  const message = (data as { message?: unknown }).message;
  if (typeof message === "string" && message) return message;
  if (Array.isArray(message) && typeof message[0] === "string") return message[0];
  return undefined;
}

const CONNECTIVITY_MESSAGE =
  "We couldn't reach the server. Please check your connection and try again.";

export function getErrorMessage(
  error: unknown,
  fallback = "An unexpected error occurred",
): string {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    // No response (network error) or a gateway failure from our proxy
    // (e.g. "Upstream API is unreachable"). Infrastructure wording —
    // never show it to users.
    if (!error.response || status === 502 || status === 503 || status === 504) {
      return CONNECTIVITY_MESSAGE;
    }
    return messageFromAxiosData(error.response?.data) || error.message || fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function getErrorStatus(error: unknown): number | undefined {
  if (error instanceof AxiosError) return error.response?.status;
  return undefined;
}

export function getErrorName(error: unknown): string | undefined {
  if (error instanceof Error) return error.name;
  return undefined;
}
