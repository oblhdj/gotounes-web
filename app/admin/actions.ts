"use server";

import { revalidatePath } from "next/cache";
import { getAdminContext } from "./data";

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readNumber(formData: FormData, key: string) {
  const value = readString(formData, key);
  if (!value) return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function readBoolean(formData: FormData, key: string) {
  const value = formData.get(key);
  return value === "on" || value === "true";
}

async function requireAdminClient() {
  const { supabase } = await getAdminContext();
  return supabase;
}

export async function approveDestinationAction(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = readString(formData, "id");

  if (!id) return;

  await supabase
    .from("destinations")
    .update({ status: "live", is_verified: true })
    .eq("id", id);

  revalidatePath("/admin");
}

export async function rejectDestinationAction(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = readString(formData, "id");

  if (!id) return;

  await supabase
    .from("destinations")
    .update({ status: "rejected", is_verified: false })
    .eq("id", id);

  revalidatePath("/admin");
}

export async function dismissReportsAction(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = readString(formData, "id");

  if (!id) return;

  await supabase
    .from("destinations")
    .update({ status: "pending", is_verified: false })
    .eq("id", id);

  revalidatePath("/admin");
}

export async function deleteDestinationAction(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = readString(formData, "id");

  if (!id) return;

  const [reviewsResult, destinationImagesResult] = await Promise.all([
    supabase.from("reviews").select("id").eq("destination_id", id),
    supabase.from("place_images").select("id").eq("destination_id", id),
  ]);

  const reviewIds = (reviewsResult.data ?? []).map((review) => review.id);

  await Promise.all([
    reviewIds.length ? supabase.from("review_likes").delete().in("review_id", reviewIds) : Promise.resolve(),
    reviewsResult.data?.length ? supabase.from("reviews").delete().eq("destination_id", id) : Promise.resolve(),
    destinationImagesResult.data?.length ? supabase.from("place_images").delete().eq("destination_id", id) : Promise.resolve(),
    supabase.from("reports").delete().eq("destination_id", id),
    supabase.from("favorites").delete().eq("destination_id", id),
  ]);

  await supabase.from("destinations").delete().eq("id", id);

  revalidatePath("/admin");
}

export async function deleteReviewAction(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = readString(formData, "id");

  if (!id) return;

  await supabase.from("review_likes").delete().eq("review_id", id);
  await supabase.from("reviews").delete().eq("id", id);

  revalidatePath("/admin");
}

export async function toggleUserBanAction(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = readString(formData, "id");

  if (!id) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_banned")
    .eq("id", id)
    .single();

  await supabase
    .from("profiles")
    .update({ is_banned: !(profile?.is_banned ?? false) })
    .eq("id", id);

  revalidatePath("/admin");
}

export async function toggleUserRoleAction(formData: FormData) {
  const supabase = await requireAdminClient();
  const id = readString(formData, "id");

  if (!id) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", id)
    .single();

  const nextRole = profile?.role === "admin" ? "user" : "admin";

  await supabase
    .from("profiles")
    .update({ role: nextRole })
    .eq("id", id);

  revalidatePath("/admin");
}

export async function updateDestinationAction(destinationId: string, formData: FormData) {
  const supabase = await requireAdminClient();

  const payload = {
    name: readString(formData, "name"),
    description: readString(formData, "description") || null,
    region: readString(formData, "region") || null,
    category: readString(formData, "category") || null,
    safety_score: readNumber(formData, "safety_score"),
    avg_price_tnd: readNumber(formData, "avg_price_tnd"),
    safety_note: readString(formData, "safety_note") || null,
    lat: readNumber(formData, "lat"),
    lng: readNumber(formData, "lng"),
    is_verified: readBoolean(formData, "is_verified"),
    status: readString(formData, "status") || "pending",
  };

  await supabase
    .from("destinations")
    .update(payload)
    .eq("id", destinationId);

  revalidatePath("/admin");
}