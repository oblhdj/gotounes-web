import Link from "next/link";
import type { TabKey } from "../types";
import { PAGE_SIZE, tabHref } from "../helpers";

export function Pagination({
  tab,
  page,
  count,
  totalPages,
}: {
  tab: TabKey;
  page: number;
  count: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-zinc-600">Showing {((page - 1) * PAGE_SIZE) + 1}-{Math.min(page * PAGE_SIZE, count)} of {count}</span>
      <div className="flex gap-2">
        <Link className={`rounded-full px-3 py-1.5 font-medium ${page <= 1 ? "pointer-events-none bg-zinc-100 text-zinc-400" : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200"}`} href={tabHref(tab, Math.max(1, page - 1))}>
          Prev
        </Link>
        <Link className={`rounded-full px-3 py-1.5 font-medium ${page >= totalPages ? "pointer-events-none bg-zinc-100 text-zinc-400" : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200"}`} href={tabHref(tab, Math.min(totalPages, page + 1))}>
          Next
        </Link>
      </div>
    </div>
  );
}
