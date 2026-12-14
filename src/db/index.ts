import { env } from "cloudflare:workers";
import { eq, isNull, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";

import { pages } from "./schema";

export function getDb() {
  return drizzle(env.DB);
}

export async function getPage(slug: string | undefined) {
  return slug
    ? getDb()
        .select()
        .from(pages)
        .where(and(eq(pages.slug, slug), isNull(pages.deleted_at)))
        .get()
    : null;
}

export async function getSlugs() {
  const rows = await getDb()
    .select({ slug: pages.slug })
    .from(pages)
    .where(isNull(pages.deleted_at))
    .all();
  return new Set(rows.map((row) => row.slug));
}
