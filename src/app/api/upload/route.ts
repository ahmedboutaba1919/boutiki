import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const ALLOWED_KINDS = new Set(["product", "logo", "banner"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

function detectImageExtensionFromBuffer(buf: Buffer): "jpg" | "png" | "webp" | "gif" | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "png";
  }
  // WebP: RIFF....WEBP
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  // GIF: GIF87a or GIF89a
  const gifHeader = buf.toString("ascii", 0, 6);
  if (gifHeader === "GIF87a" || gifHeader === "GIF89a") {
    return "gif";
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const ctx = await getVendorContext();
    if (!ctx) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const rawKind = String(formData.get("kind") || "product").trim().toLowerCase();
    const kind = ALLOWED_KINDS.has(rawKind) ? rawKind : "product";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Aucun fichier fourni" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Format non supporté (JPG, PNG ou WebP uniquement)" },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image trop lourde (maximum 5 Mo)" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detectedExt = detectImageExtensionFromBuffer(buffer);
    if (!detectedExt) {
      return NextResponse.json(
        { error: "Le contenu binaire du fichier n'est pas une image valide" },
        { status: 400 }
      );
    }

    const safeUserId = ctx.user.id.replace(/[^a-zA-Z0-9_-]/g, "");
    const fileName = `${kind}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}.${detectedExt}`;

    // Mode Supabase Storage en production
    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: "Erreur Supabase" }, { status: 500 });
      }
      const bucket = kind === "product" ? "product-images" : "store-assets";
      const storagePath = `${safeUserId}/${fileName}`;

      const { error } = await supabase.storage
        .from(bucket)
        .upload(storagePath, buffer, {
          contentType: file.type,
          cacheControl: "31536000",
          upsert: true,
        });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
      return NextResponse.json({ url: data.publicUrl });
    }

    // Mode local multi-utilisateurs : sauvegarde réelle sur disque isolée par utilisateur
    const userDir = path.join(process.cwd(), "public", "uploads", safeUserId);
    await fs.mkdir(userDir, { recursive: true });
    const targetPath = path.join(userDir, fileName);
    await fs.writeFile(targetPath, buffer);

    return NextResponse.json({
      url: `/api/uploads/${safeUserId}/${fileName}`,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Erreur lors de l'upload de l'image" },
      { status: 500 }
    );
  }
}
