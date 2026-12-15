import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const segments = (await params).path || [];
    if (segments.length < 2) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
    const safeSegments = segments.map((s) => path.basename(s));
    const filePath = path.resolve(uploadsRoot, ...safeSegments);

    // Protection stricte contre la traversée de répertoire
    if (!filePath.startsWith(uploadsRoot + path.sep)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const buffer = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
