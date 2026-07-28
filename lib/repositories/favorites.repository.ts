import { getSupabaseServerClient } from "@/lib/supabase/server";
import { DataError } from "@/lib/errors";
import type { Destination } from "@/lib/types";

export async function getFavoritesForUser(userId: string) {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("favorites")
    .select("destination_id")
    .eq("user_id", userId);

  if (error) {
    throw new DataError("Failed to load favorites", error);
  }

  return data.map((item) => item.destination_id);
}

export async function getFavoriteDestinations(userId: string) {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("favorites")
    .select("destination_id")
    .eq("user_id", userId);

  if (error) {
    throw new DataError("Failed to load favorite destinations", error);
  }

  if (!data.length) {
    return [] as Destination[];
  }

  const ids = data.map((item) => item.destination_id);

  const { data: destinations } = await supabase
    .from("destinations")
    .select("*")
    .in("id", ids)
    .order("created_at", { ascending: false });

  return (destinations ?? []) as Destination[];
}
