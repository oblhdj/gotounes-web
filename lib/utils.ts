// Shared, framework-agnostic helpers.

const DEFAULT_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "short",
  year: "numeric",
};

/** Format an ISO date string as e.g. "05 Aug 2026". */
export function formatDate(value: string, options: Intl.DateTimeFormatOptions = DEFAULT_DATE_OPTIONS): string {
  return new Date(value).toLocaleDateString("en-GB", options);
}

/** Join conditional class names, dropping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
