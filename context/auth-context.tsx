"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { createSupabaseBrowserClient } from "@/lib/supabase";

type AuthProfile = {
  display_name: string | null;
  avatar_url: string | null;
};

interface AuthContextValue {
  user: User | null;
  profile: AuthProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  signOut: () => Promise<void>;
  client: SupabaseClient<Database>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => createSupabaseBrowserClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadProfile(current: User | null) {
      if (!current) {
        if (active) setProfile(null);
        return;
      }
      const { data } = await client
        .from("profiles")
        .select("display_name, avatar_url")
        .eq("id", current.id)
        .single();
      if (!active) return;
      setProfile({
        display_name: data?.display_name ?? null,
        avatar_url:
          (data?.avatar_url as string | null) ??
          (current.user_metadata?.avatar_url as string | undefined) ??
          null,
      });
    }

    client.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(data.user);
      setLoading(false);
      void loadProfile(data.user);
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      void loadProfile(session?.user ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [client]);

  const signOut = useCallback(async () => {
    await client.auth.signOut();
    setUser(null);
    setProfile(null);
  }, [client]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isAuthenticated: Boolean(user),
      signOut,
      client,
    }),
    [user, profile, loading, signOut, client],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
