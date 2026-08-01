import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Refreshes the Supabase session cookies on each request so tokens don't
// silently expire while navigating.
//
// This layer deliberately does NOT redirect. Authentication is enforced by the
// pages themselves (`getCurrentUser()` in app/submit, app/profile,
// app/favorites and app/admin), which read the session in the same request
// context as the data they render. An earlier version redirected from here and
// bounced signed-in users to /auth, so gating now lives in one place only.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return response;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Touching getUser() is what triggers the refresh; the result is intentionally
  // unused here.
  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: ["/submit/:path*", "/profile/:path*", "/favorites/:path*", "/admin/:path*"],
};
