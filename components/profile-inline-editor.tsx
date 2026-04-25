"use client";

import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { ToastMessage } from "@/components/toast-message";
import type { Profile } from "@/lib/types";

type Props = {
  userId: string;
  email: string;
  profile: Profile | null;
};

export function ProfileInlineEditor({ userId, email, profile }: Props) {
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [location, setLocation] = useState(profile?.location ?? "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setStatus(null);

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      email,
      display_name: displayName || null,
      bio: bio || null,
      location: location || null,
    });

    if (error) {
      setStatus(error.message);
    } else {
      setStatus("Profile updated.");
    }

    setSaving(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-[#1A1A1A]">Edit profile</h2>
      <input
        value={displayName}
        onChange={(event) => setDisplayName(event.target.value)}
        placeholder="Display name"
        className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
      />
      <textarea
        value={bio}
        onChange={(event) => setBio(event.target.value)}
        rows={4}
        placeholder="Bio"
        className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
      />
      <input
        value={location}
        onChange={(event) => setLocation(event.target.value)}
        placeholder="Location"
        className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={saving}
        className="rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
      >
        {saving ? "Saving..." : "Save"}
      </button>
      {status ? <ToastMessage tone="success" message={status} /> : null}
    </form>
  );
}
