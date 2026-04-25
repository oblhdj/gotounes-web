"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Compass, Home, LogIn, Map, MapPinned, User, UserRoundCheck } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase";

type AuthState = {
  email: string | null;
  displayName: string | null;
  avatarUrl: string | null;
};

const desktopLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/map", label: "Map" },
  { href: "/submit", label: "Submit" },
];

const mobileLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/map", label: "Map", icon: Map },
  { href: "/favorites", label: "Saved", icon: UserRoundCheck },
  { href: "/profile", label: "Profile", icon: User },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [auth, setAuth] = useState<AuthState>({ email: null, displayName: null, avatarUrl: null });

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    supabase.auth.getUser().then(async ({ data }) => {
      const user = data.user;
      if (!user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .single();
      setAuth({
        email: user.email ?? null,
        displayName: profile?.display_name ?? null,
        avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? null,
      });
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setAuth({ email: null, displayName: null, avatarUrl: null });
        return;
      }
      supabase
        .from("profiles")
        .select("display_name")
        .eq("id", session.user.id)
        .single()
        .then(({ data: profile }) => {
          setAuth({
            email: session.user.email ?? null,
            displayName: profile?.display_name ?? null,
            avatarUrl: (session.user.user_metadata?.avatar_url as string | undefined) ?? null,
          });
        });
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const initials = useMemo(() => {
    const name = auth.displayName || auth.email;
    if (!name) return "";
    return name.slice(0, 1).toUpperCase();
  }, [auth.displayName, auth.email]);

  const displayLabel = useMemo(() => {
    if (auth.displayName) return auth.displayName;
    if (auth.email) return auth.email.split("@")[0];
    return "";
  }, [auth.displayName, auth.email]);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Explore", href: "/explore" },
    { name: "Map", href: "/map" },
    { name: "Submit", href: "/submit" },
  ];

  return (
    <>
      <nav className="sticky top-0 z-50 hidden w-full border-b border-black/10 bg-[#f9f9f7]/80 backdrop-blur-md md:block">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 transition hover:opacity-80">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#00A86B] text-white">
              <MapPinned size={18} />
            </div>
            <span className="text-xl font-bold text-[#1A1A1A]">GoTounes</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                    active ? "bg-black/5 text-[#1A1A1A]" : "text-[#4a4a4a] hover:bg-black/5 hover:text-[#1A1A1A]"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {auth.email ? (
              <Link href="/profile" className="inline-flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#00A86B]/10">
                {auth.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={auth.avatarUrl} alt="Avatar" className="h-8 w-8 rounded-full border border-black/10 object-cover" />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#00A86B] text-sm font-semibold text-white">
                    {initials}
                  </div>
                )}
                <span className="max-w-[180px] truncate text-sm">{displayLabel}</span>
              </Link>
            ) : (
              <Link
                href="/auth"
                className="inline-flex items-center gap-1 rounded-lg bg-[#00A86B] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
              >
                <LogIn size={16} /> Login
              </Link>
            )}
          </div>
        </div>
      </nav>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-black/10 bg-[#f9f9f7] md:hidden">
        <ul className="mx-auto grid w-full max-w-3xl grid-cols-5">
          {mobileLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(pathname, link.href);

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] transition ${
                    active ? "text-[#00A86B]" : "text-[#444]"
                  }`}
                >
                  <Icon size={18} />
                  <span>{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
