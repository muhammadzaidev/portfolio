import { isId } from "../../lib/data";
import { hasDatabase, query } from "../../lib/db";

/** Serves an uploaded picture. A picture never changes, so it can be kept by browsers and the CDN. */
export async function GET(_: Request, { params }: RouteContext<"/media/[id]">) {
  const { id } = await params;
  if (!hasDatabase || !isId(id)) return new Response("Not found", { status: 404 });
  const [row] = await query<{ bytes: Uint8Array<ArrayBuffer> }>("select bytes from media where id = $1", [id]);
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(row.bytes, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
