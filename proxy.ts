import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { safeInternalPath } from "@/lib/validation";

// Centralized auth gate (the idiomatic Next.js "ProtectedRoute"). Runs only on
// the routes listed in `config.matcher`. It also refreshes the Supabase session
// cookies on each request so tokens don't silently expire during navigation.
//
// Page-level `getCurrentUser()` guards are kept as defense-in-depth and for
// null-safety when a route needs `user.id`. Admin role checks stay in
// `app/admin/data.ts` since they require a DB lookup this layer can't do.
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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/auth";
    // Guard against open redirects when this value is later consumed.
    redirectUrl.searchParams.set("redirect", safeInternalPath(request.nextUrl.pathname));
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: ["/submit/:path*", "/profile/:path*", "/favorites/:path*", "/admin/:path*"],
};
