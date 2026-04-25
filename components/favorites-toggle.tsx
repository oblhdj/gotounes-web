"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Props = {
  destinationId: string;
  isInitiallyFavorite: boolean;
};

export function FavoritesToggle({ destinationId, isInitiallyFavorite }: Props) {
  const [isFavorite, setIsFavorite] = useState(isInitiallyFavorite);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onToggle() {
    setBusy(true);
    setError(null);
    const supabase = getSupabaseBrowserClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Sign in to save favorites.");
      setBusy(false);
      return;
    }

    if (isFavorite) {
      const { error: deleteError } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("destination_id", destinationId);

      if (deleteError) {
        setError("Unable to remove this favorite right now.");
      } else {
        setIsFavorite(false);
      }
    } else {
      const { error: insertError } = await supabase.from("favorites").insert({
        user_id: user.id,
        destination_id: destinationId,
      });

      if (insertError) {
        setError("Unable to save favorite right now.");
      } else {
        setIsFavorite(true);
      }
    }

    setBusy(false);
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onToggle}
        disabled={busy}
        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${isFavorite ? "bg-[#ef6f3c] text-white" : "bg-[#f2eee3] text-[#17323a]"}`}
      >
        <Heart size={16} fill={isFavorite ? "currentColor" : "none"} />
        {isFavorite ? "Saved" : "Save to favorites"}
      </button>
      {error ? <p className="text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
