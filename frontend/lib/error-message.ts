import { ApiError } from "@/lib/api-client";

/**
 * Turns technical request failures into short, customer-facing recovery copy.
 * Keep operation names in plain language: "load the films", "save the movie".
 */
export function errorMessage(cause: unknown, operation: string): string {
  if (cause instanceof ApiError) {
    if (cause.status === 401) return "Please sign in and try again.";
    if (cause.status === 403) return "You do not have permission to do that.";
    if (cause.status === 404) return "That item is no longer available. Go back and choose another option.";
    if (cause.status === 409) return "Something changed before we could finish. Refresh the page and try again.";
    if (cause.status >= 400 && cause.status < 500) {
      return `We couldn’t ${operation}. Check the information and try again.`;
    }
  }

  return `We couldn’t ${operation} right now. Check your connection and try again.`;
}
