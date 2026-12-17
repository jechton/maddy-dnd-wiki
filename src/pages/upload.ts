import { Buffer } from "node:buffer";

import type { APIRoute } from "astro";

import { getDb } from "@/db";
import { images } from "@/db/schema";
import { text } from "@/lib/form";

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_BYTES = 1_000_000;

export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const file = form.get("image");
  const author = text(form, "author");
  const name = text(form, "name")
    .replace(/[\[\]|]/g, "")
    .slice(0, 100);

  if (!author) {
    return new Response("Enter your name first", { status: 400 });
  } else if (!(file instanceof File)) {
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
    .values({ content_type: file.type, data, author, name })
    .returning({ id: images.id });

  return new Response(`![${name || "alt text"}](/img/${row.id})`);
};
