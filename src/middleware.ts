import { defineMiddleware } from "astro:middleware";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { users } from "@/db/schema";
import { emailFromRequest } from "@/lib/access";

// Dev has no Access in front of it, so everyone is this one fixed person.
const DEV_EMAIL = "dev@example.com";

export const onRequest = defineMiddleware(async (context, next) => {
  const email = import.meta.env.DEV ? DEV_EMAIL : await emailFromRequest(context.request);
  if (!email) return new Response("Forbidden", { status: 403 });

  const user = await getDb().select().from(users).where(eq(users.email, email)).get();
  context.locals.email = email;
  context.locals.name = user?.name ?? "";

  // Nothing else works until they've picked the name shown on their edits.
  if (!user && context.url.pathname !== "/me") {
    const back = encodeURIComponent(context.url.pathname + context.url.search);
    return context.redirect(`/me?next=${back}`);
  }
  return next();
});
