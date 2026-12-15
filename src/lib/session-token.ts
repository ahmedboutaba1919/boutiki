export const LOCAL_SESSION_COOKIE = "BOUTIKI_LOCAL_SESSION";
export const LOCAL_ADMIN_SESSION_COOKIE = "BOUTIKI_ADMIN_SESSION";
export const LOCAL_ADMIN_LOGOUT_COOKIE = "BOUTIKI_ADMIN_LOGGED_OUT";

const SESSION_SECRET =
  process.env.LOCAL_SESSION_SECRET ||
  "boutiki-local-dev-secret-key-2026-tunisia";

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): string {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  return atob(padded + pad);
}

async function signPayload(payloadB64: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(SESSION_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payloadB64));
  return toBase64Url(new Uint8Array(sig));
}

export interface LocalSessionPayload {
  userId: string;
  email: string;
  role: "vendor" | "admin";
  exp: number;
}

export async function createLocalSessionToken(
  payload: Omit<LocalSessionPayload, "exp">
): Promise<string> {
  const full: LocalSessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 14, // 14 jours
  };
  const payloadBytes = new TextEncoder().encode(JSON.stringify(full));
  const payloadB64 = toBase64Url(payloadBytes);
  const sig = await signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export async function verifyLocalSessionToken(
  token: string | undefined | null
): Promise<LocalSessionPayload | null> {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  try {
    const expectedSig = await signPayload(payloadB64);
    if (sig !== expectedSig) return null;

    const json = fromBase64Url(payloadB64);
    const parsed = JSON.parse(json) as LocalSessionPayload;
    if (!parsed.userId || !parsed.email || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
