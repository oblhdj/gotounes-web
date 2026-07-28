export type TabKey = "pending" | "flagged" | "places" | "reviews" | "users";

export type DestinationRow = {
  id: string;
  name: string;
  region: string | null;
  image_url: string | null;
  status: string | null;
  submitted_by: string | null;
  created_at: string;
};

export type ReportRow = {
  id: string;
  destination_id: string;
  user_id: string;
  type: string;
  note: string | null;
  created_at: string;
};

export type ReviewRow = {
  id: string;
  destination_id: string;
  user_id: string;
  rating: number;
  body: string | null;
  created_at: string;
};

export type UserRow = {
  id: string;
  avatar_url: string | null;
  display_name: string | null;
  email: string;
  role: string | null;
  is_banned: boolean | null;
  created_at: string;
};
