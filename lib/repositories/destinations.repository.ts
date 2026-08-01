import { getSupabaseServerClient } from "@/lib/supabase/server";
import { DataError } from "@/lib/errors";
import { escapePostgrestValue } from "@/lib/validation";
import type { Destination, PlaceImage, Review } from "@/lib/types";

export type DestinationFilters = {
  query?: string;
  region?: string;
  category?: string;
  verifiedOnly?: boolean;
  liveOnly?: boolean;
  maxPrice?: number;
};

export type ExploreFilters = {
  region?: string;
  categories?: string[];
  minSafetyScore?: number;
  sort?: "top_rated" | "newest";
  page?: number;
  pageSize?: number;
};

export type ReviewWithProfile = Review & {
  profile: {
    display_name: string | null;
  } | null;
};

export async function getDestinations(filters: DestinationFilters = {}) {
  const supabase = await getSupabaseServerClient();

  let query = supabase
    .from("destinations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(80);

  if (filters.query) {
    // Quote + escape the user value so it cannot break out of the filter and
    // inject extra PostgREST conditions.
    const safe = escapePostgrestValue(filters.query);
    query = query.or(`name.ilike."%${safe}%",region.ilike."%${safe}%"`);
  }

  if (filters.region && filters.region !== "all") {
    query = query.eq("region", filters.region);
  }

  if (filters.category && filters.category !== "all") {
    query = query.ilike("category", filters.category);
  }

  if (filters.verifiedOnly) {
    query = query.eq("is_verified", true);
  }

  if (filters.liveOnly) {
    query = query.eq("status", "live");
  }

  if (filters.maxPrice) {
    query = query.lte("avg_price_tnd", filters.maxPrice);
  }

  const { data, error } = await query;

  if (error) {
    throw new DataError("Failed to load destinations", error);
  }

  return data;
}

export async function getExploreDestinations(filters: ExploreFilters = {}) {
  const supabase = await getSupabaseServerClient();

  const pageSize = filters.pageSize ?? 12;
  const page = Math.max(1, filters.page ?? 1);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("destinations")
    .select("*", { count: "exact" })
    .eq("is_verified", true)
    .eq("status", "live");

  if (filters.region && filters.region !== "all") {
    query = query.eq("region", filters.region);
  }

  if (filters.categories && filters.categories.length) {
    query = query.in("category", filters.categories);
  }

  if (filters.minSafetyScore) {
    query = query.gte("safety_score", filters.minSafetyScore);
  }

  if (filters.sort === "top_rated") {
    query = query.order("safety_score", { ascending: false, nullsFirst: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, count, error } = await query.range(from, to);

  if (error) {
    throw new DataError("Failed to load destinations", error);
  }

  const total = count ?? 0;
  const totalPages = Math.ceil(total / pageSize);

  return {
    data: (data ?? []) as Destination[],
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function getMapDestinations() {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("destinations")
    .select("id,name,category,lat,lng,safety_score,avg_price_tnd,status")
    .eq("status", "live")
    .not("lat", "is", null)
    .not("lng", "is", null)
    .order("created_at", { ascending: false });

  if (error) {
    throw new DataError("Failed to load map destinations", error);
  }

  return (data ?? []).map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    lat: Number(item.lat),
    lng: Number(item.lng),
    safety_score: item.safety_score,
    avg_price_tnd: item.avg_price_tnd,
  }));
}

export async function getFeaturedDestinations() {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("destinations")
    .select("*")
    .or("is_verified.eq.true,safety_score.gte.80")
    .order("safety_score", { ascending: false })
    .limit(6);

  if (error) {
    throw new DataError("Failed to load featured destinations", error);
  }

  return data;
}

export async function getDestinationDetailById(id: string) {
  const supabase = await getSupabaseServerClient();

  const [destinationRes, imagesRes, reviewsRes] = await Promise.all([
    supabase.from("destinations").select("*").eq("id", id).single(),
    supabase
      .from("place_images")
      .select("*")
      .eq("destination_id", id)
      .order("display_order", { ascending: true }),
    supabase.from("reviews").select("*").eq("destination_id", id).order("created_at", { ascending: false }),
  ]);

  if (destinationRes.error || !destinationRes.data) {
    return null;
  }

  const reviews = (reviewsRes.data ?? []) as Review[];
  const userIds = [...new Set(reviews.map((review) => review.user_id))];

  let profilesById = new Map<string, { display_name: string | null }>();

  if (userIds.length) {
    // Reads the public view, not `profiles` — the table holds email addresses
    // and is restricted to the owner and admins by RLS.
    const { data: profilesData } = await supabase
      .from("public_profiles")
      .select("id,display_name")
      .in("id", userIds);

    profilesById = new Map((profilesData ?? []).map((profile) => [profile.id, { display_name: profile.display_name }]));
  }

  const reviewsWithProfile: ReviewWithProfile[] = reviews.map((review) => ({
    ...review,
    profile: profilesById.get(review.user_id) ?? null,
  }));

  return {
    destination: destinationRes.data as Destination,
    images: (imagesRes.data ?? []) as PlaceImage[],
    reviews: reviewsWithProfile,
  };
}

export async function getFilterOptions() {
  const supabase = await getSupabaseServerClient();

  const [regionsRes, categoriesRes] = await Promise.all([
    supabase.from("destinations").select("region"),
    supabase.from("destinations").select("category"),
  ]);

  const regions = [...new Set((regionsRes.data ?? []).map((r) => r.region).filter(Boolean))] as string[];
  const categories = [...new Set((categoriesRes.data ?? []).map((c) => c.category).filter(Boolean))] as string[];

  return {
    regions: regions.sort((a, b) => a.localeCompare(b)),
    categories: categories.sort((a, b) => a.localeCompare(b)),
  };
}
