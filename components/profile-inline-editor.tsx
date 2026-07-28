"use client";

import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { ToastMessage } from "@/components/toast-message";
import type { Profile } from "@/lib/types";

type Props = {
  userId: string;
  email: string;
  profile: Profile | null;
  avatarInputId?: string;
};

export function ProfileInlineEditor({ userId, email, profile, avatarInputId }: Props) {
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [location, setLocation] = useState(profile?.location ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setStatus(null);

    const supabase = createSupabaseBrowserClient();

    if (avatarFile) {
      const extension = avatarFile.name.split(".").pop() || "jpg";
      const path = `${userId}/avatar.${extension}`;

      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, avatarFile, {
        upsert: true,
      });

      if (uploadError) {
        setStatus(uploadError.message);
        setSaving(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage.from("avatars").getPublicUrl(path);

      const { error: avatarError } = await supabase.from("profiles").upsert({
        id: userId,
        email,
        avatar_url: publicUrlData.publicUrl,
      });

      if (avatarError) {
        setStatus(avatarError.message);
        setSaving(false);
        return;
      }
    }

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
    <form onSubmit={onSubmit} className="space-y-4 rounded-[28px] border border-black/10 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-[#1A1A1A]">Edit profile</h2>
        {avatarInputId ? (
          <label htmlFor={avatarInputId} className="cursor-pointer text-sm font-medium text-[#00A86B] hover:text-[#007a4f]">
            Upload avatar
          </label>
        ) : null}
      </div>
      <input
        id={avatarInputId}
        type="file"
        accept="image/*"
        onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
        className="hidden"
      />
      {avatarFile ? <p className="text-sm text-[#666]">Selected avatar: {avatarFile.name}</p> : null}
      <input
        value={displayName}
        onChange={(event) => setDisplayName(event.target.value)}
        placeholder="Display name"
        className="w-full rounded-2xl border border-black/15 px-4 py-3 text-sm outline-none transition focus:border-[#00A86B]"
      />
      <textarea
        value={bio}
        onChange={(event) => setBio(event.target.value)}
        rows={4}
        placeholder="Bio"
        className="w-full rounded-2xl border border-black/15 px-4 py-3 text-sm outline-none transition focus:border-[#00A86B]"
      />
      <input
        value={location}
        onChange={(event) => setLocation(event.target.value)}
        placeholder="Location"
        className="w-full rounded-2xl border border-black/15 px-4 py-3 text-sm outline-none transition focus:border-[#00A86B]"
      />
      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-[#00A86B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
      >
        {saving ? "Saving..." : "Save"}
      </button>
      {status ? <ToastMessage tone="success" message={status} /> : null}
    </form>
  );
}
