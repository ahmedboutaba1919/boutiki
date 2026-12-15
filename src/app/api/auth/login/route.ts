import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { readLocalDb, verifyPassword } from "@/lib/local-store";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createLocalSessionToken,
  LOCAL_ADMIN_LOGOUT_COOKIE,
  LOCAL_ADMIN_SESSION_COOKIE,
  LOCAL_SESSION_COOKIE,
} from "@/lib/session-token";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Adresse email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Utilisez Supabase Auth en mode production" },
      { status: 400 }
    );
  }

  try {
    const ipHeader =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";
    const ipLimit = checkRateLimit(
      `login:${ipHeader}`,
      12,
      15 * 60 * 1000
    );
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error:
            "Trop de tentatives de connexion. Veuillez patienter quelques minutes.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Identifiants invalides" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const db = readLocalDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: "Email ou mot de passe incorrect" },
        { status: 401 }
      );
    }

    const token = await createLocalSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Ouvre DIRECTEMENT le dashboard (ou /admin pour l'administrateur)
    const redirectTo = user.role === "admin" ? "/admin" : "/dashboard";

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
      redirectTo,
    });

    const isProd = process.env.NODE_ENV === "production";

    // Séparation stricte des cookies : l'Admin ne déconnecte jamais le Vendeur et inversement
    if (user.role === "admin") {
      response.cookies.set(LOCAL_ADMIN_SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: isProd,
        path: "/",
        maxAge: 60 * 60 * 24 * 14,
      });
      response.cookies.set(LOCAL_ADMIN_LOGOUT_COOKIE, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: isProd,
        path: "/",
        maxAge: 0,
      });
    } else {
      response.cookies.set(LOCAL_SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: isProd,
        path: "/",
        maxAge: 60 * 60 * 24 * 14,
      });
    }

    return response;
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de la connexion" },
      { status: 500 }
    );
  }
}
