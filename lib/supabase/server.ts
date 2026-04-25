import { createSupabaseServerClient } from "@/lib/supabase";

export async function getSupabaseServerClient() {
  return createSupabaseServerClient();
}
