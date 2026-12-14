import { env } from "cloudflare:workers";
import { and, eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";

import { pages, redirects } from "./schema";

export function getDb() {
  return drizzle(env.DB);
}

// A page is live until it's soft-deleted. Every page query goes through this,
// so a deleted page can't show up by accident.
const live = isNull(pages.deleted_at);

export async function getPage(slug: string | undefined) {
  return slug
    ? getDb()
        .select()
        .from(pages)
        .where(and(eq(pages.slug, slug), live))
        .get()
    : null;
}

export function listPages() {
  return getDb().select().from(pages).where(live).all();
}

// Where an old page address now points, if the page was renamed.
export async function getRedirect(slug: string | undefined) {
  return slug ? getDb().select().from(redirects).where(eq(redirects.from_slug, slug)).get() : null;
}

export async function getSlugs() {
  const rows = await getDb().select({ slug: pages.slug }).from(pages).where(live).all();
  return new Set(rows.map((row) => row.slug));
}
