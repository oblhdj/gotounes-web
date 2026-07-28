"use server";

import { getCurrentUser } from "@/lib/data";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { DAILY_SUBMISSION_LIMIT } from "@/lib/constants";
import { sanitizeExternalUrl, validateImageUpload } from "@/lib/validation";

type SubmitPlaceResult = {
  success: boolean;
  message: string;
};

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

export async function submitPlaceAction(formData: FormData): Promise<SubmitPlaceResult> {
  const user = await getCurrentUser();

  if (!user) {
    return { success: false, message: "Please sign in before submitting a place." };
  }

  const supabase = await getSupabaseServerClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_banned")
    .eq("id", user.id)
    .single();

  if (profile?.is_banned) {
    return { success: false, message: "Your account is banned from submitting places." };
  }

  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: recentSubmissions } = await supabase
    .from("destinations")
    .select("id")
    .eq("submitted_by", user.id)
    .gte("created_at", cutoff);

  if ((recentSubmissions ?? []).length >= DAILY_SUBMISSION_LIMIT) {
    return { success: false, message: "You've reached today's submission limit. Come back tomorrow!" };
  }

  const name = readString(formData, "name");
  const region = readString(formData, "region");
  const category = readString(formData, "category");
  const description = readString(formData, "description");
  const safetyNote = readString(formData, "safety_note");
  const delegation = readString(formData, "delegation");
  // Only http(s) links are stored — a `javascript:` URL would execute when the
  // link is rendered on the destination page.
  const mapsLink = sanitizeExternalUrl(readString(formData, "maps_link"));
  const avgPriceTnd = readNumber(formData, "avg_price_tnd");
  const imageValue = formData.get("image");

  if (!name || !description) {
    return { success: false, message: "Name and description are required." };
  }

  // Validate the upload before touching the database so a rejected image
  // doesn't leave an orphaned destination row behind.
  const hasImage = imageValue instanceof File && imageValue.size > 0;
  const imageCheck = hasImage ? validateImageUpload(imageValue as File) : null;

  if (imageCheck && !imageCheck.ok) {
    return { success: false, message: imageCheck.message };
  }

  const { data: destination, error } = await supabase
    .from("destinations")
    .insert({
      name,
      region,
      category,
      description,
      safety_note: safetyNote || null,
      delegation: delegation || null,
      maps_link: mapsLink,
      avg_price_tnd: avgPriceTnd,
      status: "pending",
      is_verified: false,
      submitted_by: user.id,
    })
    .select("id")
    .single();

  if (error || !destination) {
    return { success: false, message: "Unable to submit right now. Please try again." };
  }

  if (hasImage && imageCheck?.ok) {
    // Extension comes from the validated MIME type — the original filename is
    // attacker-controlled and could contain path separators.
    const filePath = `${user.id}/${destination.id}-${Date.now()}.${imageCheck.extension}`;

    const { error: uploadError } = await supabase.storage.from("place-images").upload(filePath, imageValue as File, {
      upsert: false,
      contentType: (imageValue as File).type,
    });

    if (!uploadError) {
      const { data: publicUrlData } = supabase.storage.from("place-images").getPublicUrl(filePath);

      await supabase.from("destinations").update({ image_url: publicUrlData.publicUrl }).eq("id", destination.id);

      await supabase.from("place_images").insert({
        destination_id: destination.id,
        url: publicUrlData.publicUrl,
        display_order: 1,
      });
    }
  }

  return { success: true, message: "Thanks! We'll review within 48h." };
}