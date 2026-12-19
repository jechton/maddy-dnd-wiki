import type { APIRoute } from "astro";

import { getSlugs } from "@/db";
import { text } from "@/lib/form";
import { renderMarkdown } from "@/lib/markdown";

export const POST: APIRoute = async ({ request, locals }) => {
  const form = await request.formData();
  const body = text(form, "body");

  if (body.length > 100_000) {
    return new Response("Text is too long to preview", { status: 413 });
  }

  return new Response(renderMarkdown(body, await getSlugs(locals.email)));
};
