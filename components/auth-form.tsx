"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { ToastMessage } from "@/components/toast-message";

type Mode = "login" | "signup";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [displayName, setDisplayName] = useState("");
  const [location, setLocation] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  async function upsertProfile(userId: string, userEmail: string, nextDisplayName: string, nextLocation: string) {
    const supabase = createSupabaseBrowserClient();
    await supabase.from("profiles").upsert({
      id: userId,
      email: userEmail,
      display_name: nextDisplayName || null,
      location: nextLocation || null,
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus(null);

    const supabase = createSupabaseBrowserClient();

    if (mode === "signup") {
      if (password !== confirmPassword) {
        setStatus("Passwords do not match.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName.trim() || null,
            location: location.trim() || null,
          },
        },
      });

      if (error) {
        setStatus(error.message);
        setLoading(false);
        return;
      }

      if (data.user?.id && data.user.email) {
        await upsertProfile(data.user.id, data.user.email, displayName.trim(), location.trim());
      }

      router.replace("/");
      router.refresh();
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setStatus(error.message);
      setLoading(false);
      return;
    }

    router.replace("/");
    router.refresh();
    setLoading(false);
  }

  async function onGoogle() {
    setLoading(true);
    setStatus(null);

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) {
      setStatus(error.message);
      setLoading(false);
    }
  }

  async function onResetPassword() {
    if (!email) {
      setStatus("Enter your email above first.");
      return;
    }
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset`,
    });
    setLoading(false);
    if (error) {
      setStatus(error.message);
    } else {
      setResetSent(true);
      setStatus("Reset email sent — check your inbox.");
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 rounded-xl bg-zinc-100 p-1">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
            mode === "login" ? "bg-white text-[#1A1A1A] shadow" : "text-[#555]"
          }`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
            mode === "signup" ? "bg-white text-[#1A1A1A] shadow" : "text-[#555]"
          }`}
        >
          Sign up
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        {mode === "signup" ? (
          <>
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Display name"
              className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
            />
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Location (optional)"
              className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
            />
          </>
        ) : null}

        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            className="w-full rounded-xl border border-black/20 px-3 py-2 pr-10 text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888]"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {mode === "signup" ? (
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm password"
            className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
          />
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
        >
          {loading ? "Please wait..." : mode === "signup" ? "Create account" : "Login"}
        </button>

        {mode === "login" ? (
          <button
            type="button"
            onClick={onResetPassword}
            disabled={loading}
            className="w-full text-center text-xs text-[#00A86B] hover:underline"
          >
            Forgot password?
          </button>
        ) : null}
      </form>

      <button
        type="button"
        onClick={onGoogle}
        disabled={loading}
        className="w-full rounded-xl border border-black/20 px-4 py-2 text-sm font-semibold text-[#1A1A1A] transition hover:bg-black/5"
      >
        Continue with Google
      </button>

      {status ? <ToastMessage tone="error" message={status} /> : null}
    </div>
  );
}
