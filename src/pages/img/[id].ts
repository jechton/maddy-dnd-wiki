import { Buffer } from "node:buffer";

import type { APIRoute } from "astro";
import { and, eq } from "drizzle-orm";

import { getDb, imageVisibleTo } from "@/db";
import { images } from "@/db/schema";

export const GET: APIRoute = async ({ params, locals }) => {
  const [image] = await getDb()
    .select()
    .from(images)
    .where(and(eq(images.id, Number(params.id)), imageVisibleTo(locals.email)));

  // not found and not allowed look the same, so nobody learns an image exists
  if (!image) {
    return new Response("No image found", { status: 404 });
  }

  return new Response(Buffer.from(image.data, "base64"), {
    headers: {
      "Content-Type": image.content_type,
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
};
