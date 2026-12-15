import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminEmail, isSupabaseConfigured } from "@/lib/supabase/config";
import { hashPassword, mutateLocalDb, readLocalDb } from "@/lib/local-store";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createLocalSessionToken,
  LOCAL_SESSION_COOKIE,
} from "@/lib/session-token";

const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Veuillez indiquer votre nom complet")
    .max(100),
  email: z.string().trim().toLowerCase().email("Adresse email invalide"),
  password: z
    .string()
    .min(6, "Le mot de passe doit contenir au moins 6 caractères"),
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
      `register:${ipHeader}`,
      6,
      15 * 60 * 1000
    );
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error:
            "Trop d'inscriptions récentes depuis cette connexion. Veuillez patienter.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides" },
        { status: 400 }
      );
    }

    const { fullName, email, password } = parsed.data;
    const db = readLocalDb();

    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json(
        { error: "Un compte existe déjà avec cet email. Connectez-vous." },
        { status: 409 }
      );
    }

    // Les comptes créés sur /register sont toujours des comptes vendeurs (l'Admin est séparé)
    if (isAdminEmail(email)) {
      return NextResponse.json(
        { error: "Cet email est réservé à l'administration." },
        { status: 403 }
      );
    }

    const newUser = mutateLocalDb((storeDb) => {
      const userId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const user = {
        id: userId,
        email,
        full_name: fullName,
        phone: null,
        role: "vendor" as const,
        created_at: new Date().toISOString(),
        password_hash: hashPassword(password),
      };
      storeDb.users.push(user);
      return user;
    });

    const token = await createLocalSessionToken({
      userId: newUser.id,
      email: newUser.email,
      role: "vendor",
    });

    // Ouvre DIRECTEMENT son propre dashboard où le vendeur crée lui-même sa boutique
    const response = NextResponse.json(
      {
        user: {
          id: newUser.id,
          email: newUser.email,
          full_name: newUser.full_name,
          role: newUser.role,
        },
        redirectTo: "/dashboard",
      },
      { status: 201 }
    );

    response.cookies.set(LOCAL_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });

    return response;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Erreur lors de l'inscription" },
      { status: 500 }
    );
  }
}
