import { env } from "cloudflare:workers";
import { and, eq, isNull, desc, asc, or, sql, getTableColumns } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";

import { comments, pages, redirects, revisions, users } from "./schema";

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

export async function getAnyPage(slug: string | undefined) {
  return slug ? getDb().select().from(pages).where(eq(pages.slug, slug)).get() : null;
}

export function listPages() {
  return getDb().select().from(pages).where(live).all();
}

// Live pages whose title or body contains the text. %, _ and \ in the input are
// escaped so they match themselves instead of acting as wildcards.
// Returns null when the search is too long: D1 rejects a LIKE pattern over 50 bytes.
export async function searchPages(q: string) {
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  if (new TextEncoder().encode(pattern).length > 50) return null;
  return getDb()
    .select({ slug: pages.slug, title: pages.title, body: pages.body })
    .from(pages)
    .where(
      and(
        live,
        or(
          sql`${pages.title} LIKE ${pattern} ESCAPE '\\'`,
          sql`${pages.body} LIKE ${pattern} ESCAPE '\\'`,
        ),
      ),
    )
    .all();
}

// Where an old page address now points, if the page was renamed.
export async function getRedirect(slug: string | undefined) {
  return slug ? getDb().select().from(redirects).where(eq(redirects.from_slug, slug)).get() : null;
}

export async function getSlugs() {
  const rows = await getDb().select({ slug: pages.slug }).from(pages).where(live).all();
  return new Set(rows.map((row) => row.slug));
}

// What to show as the author: the writer's current name, so a rename shows everywhere,
// or the name typed when the row was written (rows from before sign-in have no email).
// Use it with .leftJoin(users, eq(users.email, table.author_email)).
export const shownAuthor = (written: SQLiteColumn) =>
  sql<string>`coalesce(${users.name}, ${written})`;

export function getRevisions(slug: string) {
  return getDb()
    .select({ ...getTableColumns(revisions), author: shownAuthor(revisions.author) })
    .from(revisions)
    .leftJoin(users, eq(users.email, revisions.author_email))
    .where(eq(revisions.slug, slug))
    .orderBy(desc(revisions.id))
    .all();
}

export function getComment(id: number) {
  return getDb().select().from(comments).where(eq(comments.id, id)).get();
}

export function getComments(slug: string) {
  return getDb()
    .select({ ...getTableColumns(comments), author: shownAuthor(comments.author) })
    .from(comments)
    .leftJoin(users, eq(users.email, comments.author_email))
    .where(eq(comments.slug, slug))
    .orderBy(asc(comments.id))
    .all();
}
