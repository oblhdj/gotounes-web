import type { Database } from "@/lib/supabase/database.types";

export type Destination = Database["public"]["Tables"]["destinations"]["Row"];
export type PlaceImage = Database["public"]["Tables"]["place_images"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Review = Database["public"]["Tables"]["reviews"]["Row"];
export type Favorite = Database["public"]["Tables"]["favorites"]["Row"];

export type DestinationWithImages = Destination & {
  place_images?: PlaceImage[];
};

export type DestinationWithRating = Destination & {
  review_count: number;
  avg_rating: number | null;
};
