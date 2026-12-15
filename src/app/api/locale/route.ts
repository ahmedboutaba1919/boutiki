import { NextResponse } from "next/server";
import { isValidLocale, LOCALE_COOKIE_NAME } from "@/i18n/config";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const locale = body?.locale;
    if (!isValidLocale(locale)) {
      return NextResponse.json({ error: "Invalid locale" }, { status: 400 });
    }

    const response = NextResponse.json({ ok: true, locale });
    response.cookies.set(LOCALE_COOKIE_NAME, locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
