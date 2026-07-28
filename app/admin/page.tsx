import Link from "next/link";
import type { ReactNode } from "react";
import {
  getAdminContext,
  getFlagged,
  getPendingQueue,
  getPlacesPage,
  getReviewsPage,
  getUsersPage,
} from "./data";
import { TAB_LABELS, normalizePage, normalizeTab, tabHref } from "./helpers";
import { PendingTab } from "./_components/PendingTab";
import { FlaggedTab } from "./_components/FlaggedTab";
import { PlacesTab } from "./_components/PlacesTab";
import { ReviewsTab } from "./_components/ReviewsTab";
import { UsersTab } from "./_components/UsersTab";

type SearchParams = Promise<{
  tab?: string | string[];
  page?: string | string[];
}>;

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const tab = normalizeTab(params.tab);
  const page = normalizePage(params.page);
  const { supabase, profile } = await getAdminContext();

  let content: ReactNode = null;

  if (tab === "pending") {
    content = <PendingTab {...(await getPendingQueue(supabase))} />;
  } else if (tab === "flagged") {
    content = <FlaggedTab {...(await getFlagged(supabase))} />;
  } else if (tab === "places") {
    content = <PlacesTab page={page} {...(await getPlacesPage(supabase, page))} />;
  } else if (tab === "reviews") {
    content = <ReviewsTab page={page} {...(await getReviewsPage(supabase, page))} />;
  } else if (tab === "users") {
    content = <UsersTab page={page} {...(await getUsersPage(supabase, page))} />;
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-3xl border border-black/10 bg-[linear-gradient(135deg,rgba(23,50,58,0.96),rgba(0,106,106,0.92))] p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.28em] text-white/70">Moderator dashboard</p>
            <h1 className="text-3xl font-semibold">Admin Dashboard</h1>
            <p className="max-w-2xl text-sm text-white/75">Review submissions, triage reports, manage places, moderate reviews, and control user access from one place.</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white/85">
            Logged in as {profile.display_name || profile.email}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {TAB_LABELS.map((item) => (
            <Link
              key={item.key}
              href={tabHref(item.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${tab === item.key ? "bg-white text-[#17323a]" : "bg-white/10 text-white hover:bg-white/20"}`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      {content}
    </main>
  );
}
