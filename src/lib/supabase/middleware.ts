import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail, isSupabaseConfigured } from "./config";
import {
  LOCAL_ADMIN_LOGOUT_COOKIE,
  LOCAL_ADMIN_SESSION_COOKIE,
  LOCAL_SESSION_COOKIE,
  verifyLocalSessionToken,
} from "@/lib/session-token";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;

  const isProd = process.env.NODE_ENV === "production";

  // Si une page redirige vers /login?expired=1 ou /admin/login?expired=1, on nettoie uniquement le cookie concerné
  if (
    (pathname === "/login" || pathname === "/register") &&
    request.nextUrl.searchParams.has("expired")
  ) {
    supabaseResponse.cookies.set(LOCAL_SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 0,
    });
    return supabaseResponse;
  }

  if (pathname === "/admin/login" && request.nextUrl.searchParams.has("expired")) {
    supabaseResponse.cookies.set(LOCAL_ADMIN_SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 0,
    });
    return supabaseResponse;
  }

  // ==================== MODE LOCAL MULTI-UTILISATEURS ====================
  if (!isSupabaseConfigured()) {
    // /login, /register et /admin/login restent TOUJOURS accessibles
    if (
      pathname === "/login" ||
      pathname === "/register" ||
      pathname === "/admin/login"
    ) {
      return supabaseResponse;
    }

    // 1. Espace Vendeur (/dashboard) : utilise sa propre session vendeur (LOCAL_SESSION_COOKIE), 100 % séparée de /admin
    if (pathname.startsWith("/dashboard")) {
      const vendorToken = request.cookies.get(LOCAL_SESSION_COOKIE)?.value;
      const vendorSession = await verifyLocalSessionToken(vendorToken);
      if (!vendorSession || vendorSession.role === "admin") {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/login";
        return NextResponse.redirect(loginUrl);
      }
      return supabaseResponse;
    }

    // 2. Espace Admin (/admin) : 100 % séparé des comptes vendeurs (ne redirige JAMAIS vers /dashboard)
    if (pathname.startsWith("/admin")) {
      const adminToken = request.cookies.get(LOCAL_ADMIN_SESSION_COOKIE)?.value;
      const adminSession = await verifyLocalSessionToken(adminToken);
      const isValidAdminSession = adminSession?.role === "admin";
      const explicitlyLoggedOut =
        request.cookies.get(LOCAL_ADMIN_LOGOUT_COOKIE)?.value === "1";

      // En mode local, /admin s'ouvre directement pour le propriétaire de la plateforme sauf s'il s'est déconnecté explicitement
      if (explicitlyLoggedOut && !isValidAdminSession) {
        const adminLogin = request.nextUrl.clone();
        adminLogin.pathname = "/admin/login";
        return NextResponse.redirect(adminLogin);
      }
      return supabaseResponse;
    }

    return supabaseResponse;
  }

  // ==================== MODE SUPABASE PRODUCTION ====================
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options?: CookieOptions;
          }[]
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAdmin = Boolean(user && isAdminEmail(user.email));

  if (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/admin/login"
  ) {
    return supabaseResponse;
  }

  if (pathname.startsWith("/dashboard")) {
    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      return NextResponse.redirect(loginUrl);
    }
  }

  if (pathname.startsWith("/admin")) {
    if (!user || !isAdmin) {
      const adminLogin = request.nextUrl.clone();
      adminLogin.pathname = "/admin/login";
      return NextResponse.redirect(adminLogin);
    }
  }

  return supabaseResponse;
}
