import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/data";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { PAGE_SIZE } from "./helpers";
import type { DestinationRow, ReportRow, ReviewRow, UserRow } from "./types";

export type AdminProfile = {
  id: string;
  email: string;
  display_name: string | null;
  created_at: string;
  bio: string | null;
  location: string | null;
  avatar_url: string | null;
  role: string | null;
  is_banned: boolean | null;
};

type SupabaseClient = Awaited<ReturnType<typeof getSupabaseServerClient>>;

export async function getAdminContext() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth");
  }

  const supabase = await getSupabaseServerClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, display_name, created_at, bio, location, avatar_url, role, is_banned")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  return {
    supabase,
    user,
    profile: profile as AdminProfile,
  };
}

export async function getProfileDisplayNames(supabase: SupabaseClient, ids: string[]) {
  if (!ids.length) {
    return new Map<string, string>();
  }

  const { data } = await supabase
    .from("profiles")
    .select("id, display_name")
    .in("id", ids);

  return new Map((data ?? []).map((profile) => [profile.id, profile.display_name || "Unknown"]));
}

export async function getDestinationNames(supabase: SupabaseClient, ids: string[]) {
  if (!ids.length) {
    return new Map<string, string>();
  }

  const { data } = await supabase
    .from("destinations")
    .select("id, name")
    .in("id", ids);

  return new Map((data ?? []).map((destination) => [destination.id, destination.name || "Unknown"]));
}

export async function getPendingQueue(supabase: SupabaseClient) {
  const { data } = await supabase
    .from("destinations")
    .select("id, name, region, image_url, status, submitted_by, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  const destinations = (data ?? []) as DestinationRow[];
  const submitterMap = await getProfileDisplayNames(
    supabase,
    [...new Set(destinations.map((item) => item.submitted_by).filter(Boolean))] as string[],
  );

  return { destinations, submitterMap };
}

export async function getFlagged(supabase: SupabaseClient) {
  const { data: destinationRows } = await supabase
    .from("destinations")
    .select("id, name, region, status, submitted_by, created_at")
    .eq("status", "under_review")
    .order("created_at", { ascending: false });

  const destinations = (destinationRows ?? []) as DestinationRow[];
  const destinationIds = destinations.map((item) => item.id);
  const submitterMap = await getProfileDisplayNames(
    supabase,
    [...new Set(destinations.map((item) => item.submitted_by).filter(Boolean))] as string[],
  );

  const { data: reportRows } = destinationIds.length
    ? await supabase
        .from("reports")
        .select("id, destination_id, user_id, type, note, created_at")
        .in("destination_id", destinationIds)
        .order("created_at", { ascending: false })
    : { data: [] as ReportRow[] };

  const reports = (reportRows ?? []) as ReportRow[];
  const reporterMap = await getProfileDisplayNames(
    supabase,
    [...new Set(reports.map((report) => report.user_id))],
  );

  const reportsByDestination = reports.reduce<Record<string, ReportRow[]>>((accumulator, report) => {
    if (!accumulator[report.destination_id]) {
      accumulator[report.destination_id] = [];
    }
    accumulator[report.destination_id].push(report);
    return accumulator;
  }, {});

  return { destinations, submitterMap, reportsByDestination, reporterMap };
}

export async function getPlacesPage(supabase: SupabaseClient, page: number) {
  const { data, count } = await supabase
    .from("destinations")
    .select("id, name, region, image_url, status, submitted_by, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const places = (data ?? []) as DestinationRow[];
  const submitterMap = await getProfileDisplayNames(
    supabase,
    [...new Set(places.map((item) => item.submitted_by).filter(Boolean))] as string[],
  );
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return { places, submitterMap, count: count ?? 0, totalPages };
}

export async function getReviewsPage(supabase: SupabaseClient, page: number) {
  const { data, count } = await supabase
    .from("reviews")
    .select("id, destination_id, user_id, rating, body, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const reviews = (data ?? []) as ReviewRow[];
  const destinationMap = await getDestinationNames(
    supabase,
    [...new Set(reviews.map((review) => review.destination_id))],
  );
  const reviewerMap = await getProfileDisplayNames(
    supabase,
    [...new Set(reviews.map((review) => review.user_id))],
  );
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return { reviews, destinationMap, reviewerMap, count: count ?? 0, totalPages };
}

export async function getUsersPage(supabase: SupabaseClient, page: number) {
  const { data, count } = await supabase
    .from("profiles")
    .select("id, avatar_url, display_name, email, role, is_banned, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const users = (data ?? []) as UserRow[];
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return { users, count: count ?? 0, totalPages };
}