import type { PostgrestError } from "@supabase/supabase-js";

/**
 * Thrown by repositories when a data read/write fails. Surfacing this (instead
 * of silently returning an empty result) lets Next's error boundaries show a
 * real failure state rather than a misleading "no data" screen.
 */
export class DataError extends Error {
  readonly cause?: PostgrestError | null;

  constructor(context: string, cause?: PostgrestError | null) {
    super(cause ? `${context}: ${cause.message}` : context);
    this.name = "DataError";
    this.cause = cause;
  }
}
