import { Buffer } from "node:buffer";

import type { APIRoute } from "astro";

import { getDb } from "@/db";
import { images } from "@/db/schema";
import { text } from "@/lib/form";

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_BYTES = 1_000_000;

export const POST: APIRoute = async ({ request, locals }) => {
  const form = await request.formData();
  const file = form.get("image");
  const { name: author, email: author_email } = locals; // from the sign-in, never from the form
  const name = text(form, "name")
    .replace(/[\[\]|]/g, "")
    .slice(0, 100);

  if (!(file instanceof File)) {
    return new Response("Not a valid file", { status: 400 });
  } else if (!IMAGE_TYPES.includes(file.type)) {
    return new Response(
      `Not a valid file type. Valid types are ${IMAGE_TYPES.map((type) => type.replace("image/", "").toUpperCase()).join(", ")}`,
      { status: 400 },
    );
  } else if (file.size > MAX_BYTES) {
    return new Response(`File too large. Maximum size is ${MAX_BYTES / 1_000_000} MB`, {
      status: 413,
    });
  }

  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  const db = getDb();
  const [row] = await db
    .insert(images)
    .values({ content_type: file.type, data, author, author_email, name })
    .returning({ id: images.id });

  return new Response(`![${name || "alt text"}](/img/${row.id})`);
};
