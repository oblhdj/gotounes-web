import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Destination, Profile } from "@/lib/types";

export async function getProfile(userId: string) {
  const supabase = await getSupabaseServerClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();

  return (data ?? null) as Profile | null;
}

export async function getProfileDashboard(userId: string) {
  const supabase = await getSupabaseServerClient();

  const [profileRes, favoriteIdsRes, submittedRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).single(),
    supabase
      .from("favorites")
      .select("destination_id")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("destinations")
      .select("*")
      .eq("submitted_by", userId)
      .order("created_at", { ascending: false }),
  ]);

  const favoriteIds = (favoriteIdsRes.data ?? []).map((row) => row.destination_id);
  let favorites: Destination[] = [];

  if (favoriteIds.length) {
    const { data: favoriteDestinations } = await supabase
      .from("destinations")
      .select("*")
      .in("id", favoriteIds)
      .order("created_at", { ascending: false });

    favorites = (favoriteDestinations ?? []) as Destination[];
  }

  return {
    profile: (profileRes.data ?? null) as Profile | null,
    favorites,
    submitted: (submittedRes.data ?? []) as Destination[],
  };
}
