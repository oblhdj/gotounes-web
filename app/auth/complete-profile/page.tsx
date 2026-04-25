"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase";

export default function CompleteProfilePage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    async function checkProfile() {
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase.auth.getUser();
      const user = data.user;

      if (!user) {
        router.replace("/auth");
        return;
      }

      const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", user.id).single();

      if (profile?.display_name) {
        router.replace("/");
        return;
      }

      setChecked(true);
    }

    void checkProfile();
  }, [router]);

  if (!checked) return null;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      router.replace("/auth");
      return;
    }

    await supabase.from("profiles").upsert({
      id: user.id,
      display_name: displayName.trim(),
      email: user.email ?? "",
    });

    router.replace("/");
  }

  return (
    <main className="mx-auto w-full max-w-md space-y-5 px-4 py-12">
      <h1 className="text-3xl font-semibold text-[#1A1A1A]">One last step</h1>
      <p className="text-[#4a4a4a]">Choose a display name for your GoTounes profile.</p>
      <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
        <input
          required
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
        >
          {loading ? "Saving..." : "Save and continue"}
        </button>
      </form>
    </main>
  );
}
