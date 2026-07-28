"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/context/auth-context";

type Props = {
  className?: string;
};

export function SignOutButton({ className }: Props) {
  const router = useRouter();
  const { signOut } = useAuth();
  const [loading, setLoading] = useState(false);

  async function onSignOut() {
    setLoading(true);
    await signOut();
    router.replace("/auth");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={onSignOut}
      disabled={loading}
      className={
        className ??
        "inline-flex items-center gap-2 rounded-lg border border-black/15 px-3 py-2 text-sm font-medium text-[#1A1A1A] transition hover:bg-black/5"
      }
    >
      <LogOut size={16} />
      {loading ? "Signing out..." : "Sign out"}
    </button>
  );
}
