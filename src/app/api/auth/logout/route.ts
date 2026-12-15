import { NextResponse } from "next/server";
import {
  LOCAL_ADMIN_LOGOUT_COOKIE,
  LOCAL_ADMIN_SESSION_COOKIE,
  LOCAL_SESSION_COOKIE,
} from "@/lib/session-token";

export async function POST(request: Request) {
  let scope = "vendor";
  try {
    const body = await request.json();
    if (body?.scope === "admin") {
      scope = "admin";
    }
  } catch {
    // default vendor scope
  }

  const response = NextResponse.json({ ok: true, scope });
  const isProd = process.env.NODE_ENV === "production";

  if (scope === "admin") {
    response.cookies.set(LOCAL_ADMIN_SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 0,
    });
    response.cookies.set(LOCAL_ADMIN_LOGOUT_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
  } else {
    response.cookies.set(LOCAL_SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 0,
    });
  }

  return response;
}
