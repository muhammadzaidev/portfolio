import sharp from "sharp";
import { isForeign } from "../../api/rate-limit";
import { isAdmin } from "../../lib/auth";
import { query } from "../../lib/db";

const MAX_BYTES = 4.4 * 1024 * 1024; // Vercel refuses larger requests

/** Saves a picture. It is always re-encoded, so nothing but pixels gets through. */
export async function POST(request: Request) {
  if (isForeign(request) || !(await isAdmin())) return Response.json({ error: "Please sign in again." }, { status: 403 });

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File) || !file.size) return Response.json({ error: "Choose a picture." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "This picture is too large. Use one under 4 MB." }, { status: 413 });

  try {
    const { data, info } = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 120_000_000 })
      .rotate() // applies the camera's orientation before that note is removed
      .resize({ width: 2000, height: 14_000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    const name = file.name.replace(/\.[^.]*$/, "").slice(0, 120) || "Picture";
    const [row] = await query<{ id: string }>("insert into media (name, width, height, bytes) values ($1, $2, $3, $4) returning id", [
      name,
      info.width,
      info.height,
      data,
    ]);
    return Response.json({ src: `/media/${row.id}`, name });
  } catch (error) {
    console.error("Upload failed:", error);
    return Response.json({ error: "This file could not be read as a picture. Use PNG, JPG or WebP." }, { status: 400 });
  }
}
