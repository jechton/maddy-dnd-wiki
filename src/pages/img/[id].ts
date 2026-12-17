import { Buffer } from "node:buffer";

import type { APIRoute } from "astro";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { images } from "@/db/schema";

export const GET: APIRoute = async ({ params }) => {
  const [image] = await getDb()
    .select()
    .from(images)
    .where(eq(images.id, Number(params.id)));

  if (!image || image.deleted_at) {
    return new Response("No image found", { status: 404 });
  }

  return new Response(Buffer.from(image.data, "base64"), {
    headers: {
      "Content-Type": image.content_type,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
