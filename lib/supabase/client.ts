"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase";

export function getSupabaseBrowserClient() {
  return createSupabaseBrowserClient();
}
