import type { TabKey } from "./types";

export { formatDate } from "@/lib/utils";

export const PAGE_SIZE = 20;

export const TAB_LABELS: Array<{ key: TabKey; label: string }> = [
  { key: "pending", label: "Pending Queue" },
  { key: "flagged", label: "Flagged" },
  { key: "places", label: "All Places" },
  { key: "reviews", label: "Reviews" },
  { key: "users", label: "Users" },
];

export function normalizeTab(value: string | string[] | undefined): TabKey {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "flagged" || raw === "places" || raw === "reviews" || raw === "users") return raw;
  return "pending";
}

export function normalizePage(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw ?? "1");
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export function tabHref(tab: TabKey, page?: number) {
  const params = new URLSearchParams({ tab });
  if (page && page > 1) params.set("page", String(page));
  return `/admin?${params.toString()}`;
}

export function statusClass(status: string | null) {
  switch (status) {
    case "live":
      return "bg-emerald-100 text-emerald-800";
    case "pending":
      return "bg-sky-100 text-sky-800";
    case "under_review":
      return "bg-amber-100 text-amber-800";
    case "rejected":
      return "bg-rose-100 text-rose-800";
    default:
      return "bg-zinc-100 text-zinc-700";
  }
}

export function roleClass(role: string | null) {
  return role === "admin" ? "bg-indigo-100 text-indigo-800" : "bg-zinc-100 text-zinc-700";
}

export function banClass(isBanned: boolean | null) {
  return isBanned ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800";
}

export function preview(text: string | null, limit = 100) {
  const value = text?.trim() || "No note provided.";
  return value.length > limit ? `${value.slice(0, limit).trimEnd()}…` : value;
}
